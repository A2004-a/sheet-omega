import os, pathlib, shutil, subprocess, sys
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
AND = ROOT / "android"
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

SDK = pathlib.Path(r"C:\Users\amiyo garai\AppData\Local\Android\Sdk")
BT = SDK / "build-tools" / "36.0.0"
PLATFORM = SDK / "platforms" / "android-34" / "android.jar"
JDK_BIN = pathlib.Path(r"C:\tools\jdk-21.0.13+9\bin")

AAPT2 = BT / "aapt2.exe"
D8 = BT / "d8.bat"
ZIPALIGN = BT / "zipalign.exe"
APKSIGNER = BT / "apksigner.bat"
JAVAC = JDK_BIN / "javac.exe"
KEYTOOL = JDK_BIN / "keytool.exe"

for p in [AAPT2, D8, ZIPALIGN, APKSIGNER, PLATFORM, JAVAC, KEYTOOL]:
    assert p.exists(), f"Missing tool/file: {p}"

# 1. Generate mipmap launcher icons (square + round)
res_dir = AND / "res"
src_icon = ROOT / "assets" / "apple-touch-icon.png"
base_img = Image.open(src_icon).convert("RGBA")
for dpi, sz in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
    dd = res_dir / f"mipmap-{dpi}"
    dd.mkdir(parents=True, exist_ok=True)
    sq = base_img.resize((sz, sz), Image.LANCZOS)
    sq.save(dd / "ic_launcher.png", "PNG")
    mask = Image.new("L", (sz, sz), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, sz - 1, sz - 1), fill=255)
    rnd = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    rnd.paste(sq, (0, 0), mask)
    rnd.save(dd / "ic_launcher_round.png", "PNG")

# 2. Read version metadata dynamically from AndroidManifest.xml
manifest_path = AND / "AndroidManifest.xml"
tree = ET.parse(manifest_path)
m_root = tree.getroot()
AND_NS = "{http://schemas.android.com/apk/res/android}"
VER_CODE = m_root.attrib.get(AND_NS + "versionCode", "3")
VER_NAME = m_root.attrib.get(AND_NS + "versionName", "0.0.1")

# 3. Stage clean web assets into android/assets/www
assets_root = AND / "assets"
www = assets_root / "www"
if assets_root.exists():
    shutil.rmtree(assets_root)
www.mkdir(parents=True)
shutil.copy2(ROOT / "index.html", www / "index.html")
for sub in ["assets", "css", "js"]:
    shutil.copytree(ROOT / sub, www / sub)

# 4. Clean & prepare build folders
bld = AND / "build"
if bld.exists():
    shutil.rmtree(bld)
gen = bld / "gen"
obj = bld / "obj"
dex = bld / "dex"
res_zip = bld / "res.zip"
for d in [gen, obj, dex]:
    d.mkdir(parents=True, exist_ok=True)

def run(cmd, env=None):
    print("RUN:", " ".join(str(x) for x in cmd), flush=True)
    e = os.environ.copy()
    e["JAVA_HOME"] = str(JDK_BIN.parent)
    e["PATH"] = str(JDK_BIN) + os.pathsep + e.get("PATH", "")
    if env:
        e.update(env)
    r = subprocess.run([str(x) for x in cmd], env=e, capture_output=True, text=True)
    if r.stdout: print(r.stdout.strip())
    if r.stderr: print(r.stderr.strip(), file=sys.stderr)
    if r.returncode != 0:
        raise RuntimeError(f"Command failed ({r.returncode}): {cmd[0]}")

try:
    # 5. Compile resources & link base APK with assets
    run([AAPT2, "compile", "--dir", res_dir, "-o", res_zip])

    unsigned_apk = bld / "app-unsigned.apk"
    run([
        AAPT2, "link",
        "-o", unsigned_apk,
        "-I", PLATFORM,
        "--manifest", manifest_path,
        "-A", assets_root,
        "--java", gen,
        "--min-sdk-version", "24",
        "--target-sdk-version", "34",
        "--version-code", VER_CODE,
        "--version-name", VER_NAME,
        res_zip
    ])

    # 6. Compile Java sources
    java_files = list((AND / "src").rglob("*.java")) + list(gen.rglob("*.java"))
    run([
        JAVAC,
        "--release", "11",
        "-classpath", PLATFORM,
        "-d", obj,
        *java_files
    ])

    # 7. Dex compiled classes with d8
    class_files = list(obj.rglob("*.class"))
    run([
        D8,
        "--release",
        "--min-api", "24",
        "--lib", PLATFORM,
        "--output", dex,
        *class_files
    ])

    # 8. Package classes.dex cleanly alongside resources (rewrite entries cleanly so zipalign sees clean headers)
    import zipfile
    packed_apk = bld / "app-packed.apk"
    with zipfile.ZipFile(unsigned_apk, "r") as zin, zipfile.ZipFile(packed_apk, "w") as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            zi = zipfile.ZipInfo(item.filename)
            zi.compress_type = item.compress_type
            zout.writestr(zi, data)
        for df in sorted(dex.glob("*.dex")):
            zout.write(df, df.name, compress_type=zipfile.ZIP_DEFLATED)

    # 9. Align APK
    aligned_apk = bld / "app-aligned.apk"
    run([ZIPALIGN, "-f", "-p", "4", packed_apk, aligned_apk])

    # 10. Generate release keystore if not already present, then sign + verify
    ks = AND / "sheet-omega-release.jks"
    if not ks.exists():
        run([
            KEYTOOL, "-genkeypair", "-v",
            "-keystore", ks,
            "-alias", "sheetomega",
            "-keyalg", "RSA",
            "-keysize", "2048",
            "-validity", "10000",
            "-storepass", "SheetOmega2026!",
            "-keypass", "SheetOmega2026!",
            "-dname", "CN=Sheet Omega, OU=App, O=Sheet Omega, L=City, S=State, C=US"
        ])

    final_apk = DIST / "Sheet-Omega.apk"
    run([
        APKSIGNER, "sign",
        "--ks", ks,
        "--ks-key-alias", "sheetomega",
        "--ks-pass", "pass:SheetOmega2026!",
        "--key-pass", "pass:SheetOmega2026!",
        "--v1-signing-enabled", "true",
        "--v2-signing-enabled", "true",
        "--v3-signing-enabled", "true",
        "--out", final_apk,
        aligned_apk
    ])

    run([ZIPALIGN, "-c", "-p", "4", final_apk])
    run([APKSIGNER, "verify", "--verbose", final_apk])
    run([AAPT2, "dump", "badging", final_apk])
    print(f"\nBUILT APK: {final_apk} ({final_apk.stat().st_size / 1024 / 1024:.2f} MB)")
finally:
    for tmp in (assets_root, bld):
        if tmp.exists():
            shutil.rmtree(tmp, ignore_errors=True)
