"""Builds dist/Sheet-Omega.apk.

Needs JDK 17 or newer and an Android SDK (ANDROID_HOME) with build-tools and a platform.
Android installs an update only when it is signed with the same key, so the key stays out of the repository:
  ANDROID_KEYSTORE, ANDROID_KEYSTORE_PASSWORD   sign with this key
  (nothing)                                     write dist/Sheet-Omega-unsigned.apk, to be signed later
  --test                                        a debuggable build with a throw-away key, only for testing
"""
import os, pathlib, shutil, subprocess, sys, zipfile
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
AND = ROOT / "android"
DIST = ROOT / "dist"
BLD = AND / "build"
TEST = "--test" in sys.argv
WIN = sys.platform == "win32"

home = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT") or sys.exit("Set ANDROID_HOME to your Android SDK.")
newest = lambda d: max(d.iterdir(), key=lambda p: [int(x) for x in "".join(c if c.isdigit() else " " for c in p.name).split()] or [0])
BT = newest(pathlib.Path(home) / "build-tools")
PLATFORM = pathlib.Path(home) / "platforms" / "android-34" / "android.jar"
assert PLATFORM.exists(), f"Missing {PLATFORM}: install platforms;android-34"
tool = lambda name, ext=".exe": BT / (name + (ext if WIN else ""))
AAPT2, ZIPALIGN, D8, APKSIGNER = tool("aapt2"), tool("zipalign"), tool("d8", ".bat"), tool("apksigner", ".bat")

NS = "{http://schemas.android.com/apk/res/android}"
version = ET.parse(AND / "AndroidManifest.xml").getroot().attrib[NS + "versionName"]
assert version == (ROOT / "VERSION").read_text().strip(), "AndroidManifest.xml and VERSION differ"


def run(*cmd):
    print("RUN:", cmd[0], *cmd[1:3], "…", flush=True)
    subprocess.check_call([str(c) for c in cmd])


DIST.mkdir(exist_ok=True)
shutil.rmtree(BLD, ignore_errors=True)
for d in ("gen", "obj", "dex", "assets/www"):
    (BLD / d).mkdir(parents=True)
try:
    www = BLD / "assets/www"
    shutil.copy2(ROOT / "index.html", www)
    for sub in ("assets", "css", "js"):
        shutil.copytree(ROOT / sub, www / sub)

    run(AAPT2, "compile", "--dir", AND / "res", "-o", BLD / "res.zip")
    run(AAPT2, "link", "-o", BLD / "base.apk", "-I", PLATFORM, "--manifest", AND / "AndroidManifest.xml",
        "-A", BLD / "assets", "--java", BLD / "gen", "--min-sdk-version", "24", "--target-sdk-version", "34",
        *(["--debug-mode"] if TEST else []), BLD / "res.zip")
    run("javac", "--release", "11", "-nowarn", "-classpath", PLATFORM, "-d", BLD / "obj",
        *(AND / "src").rglob("*.java"), *(BLD / "gen").rglob("*.java"))
    run(D8, "--release", "--min-api", "24", "--lib", PLATFORM, "--output", BLD / "dex", *(BLD / "obj").rglob("*.class"))
    with zipfile.ZipFile(BLD / "base.apk", "a", zipfile.ZIP_DEFLATED) as z:
        for dex in sorted((BLD / "dex").glob("*.dex")):
            z.write(dex, dex.name)
    run(ZIPALIGN, "-f", "-p", "4", BLD / "base.apk", BLD / "aligned.apk")

    ks, pw = os.environ.get("ANDROID_KEYSTORE"), os.environ.get("ANDROID_KEYSTORE_PASSWORD", "")
    out = DIST / "Sheet-Omega.apk"
    if TEST:
        out, ks, pw = DIST / "Sheet-Omega-test.apk", BLD / "test.jks", "testing"
        run("keytool", "-genkeypair", "-keystore", ks, "-alias", "test", "-keyalg", "RSA", "-keysize", "2048",
            "-validity", "30", "-storepass", pw, "-keypass", pw, "-dname", "CN=Test build")
    if ks:
        os.environ["KS_PASS"] = pw
        run(APKSIGNER, "sign", "--ks", ks, "--ks-pass", "env:KS_PASS", "--out", out, BLD / "aligned.apk")
        run(APKSIGNER, "verify", "--verbose", out)
    else:
        out = DIST / "Sheet-Omega-unsigned.apk"
        shutil.copy2(BLD / "aligned.apk", out)
    print(f"Built {out} ({out.stat().st_size / 1e6:.2f} MB)")
finally:
    shutil.rmtree(BLD, ignore_errors=True)
