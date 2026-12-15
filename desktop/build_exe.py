import os, pathlib, shutil, subprocess
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
DESK = ROOT / "desktop"
TAURI = DESK / "src-tauri"
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

# 1. Generate multi-resolution icons
src_icon = ROOT / "assets" / "apple-touch-icon.png"
icons_dir = TAURI / "icons"
icons_dir.mkdir(parents=True, exist_ok=True)
img = Image.open(src_icon).convert("RGBA")
for name, sz in [("32x32.png", 32), ("128x128.png", 128), ("128x128@2x.png", 256), ("icon.png", 512)]:
    img.resize((sz, sz), Image.LANCZOS).save(icons_dir / name, format="PNG")
img.save(icons_dir / "icon.ico", format="ICO", sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
img.save(icons_dir / "icon.icns", format="ICNS")

# 2. Stage clean web bundle, build offline release binary & NSIS Setup
dist_web = DESK / "web-dist"
if dist_web.exists():
    shutil.rmtree(dist_web)
dist_web.mkdir(parents=True)
try:
    shutil.copy2(ROOT / "index.html", dist_web / "index.html")
    for sub in ["assets", "css", "js"]:
        shutil.copytree(ROOT / sub, dist_web / sub)

    # 3. Compile Tauri desktop executable
    vcvars = r"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
    cmd = f'call "{vcvars}" && cargo build --manifest-path "{TAURI / "Cargo.toml"}" --release --offline'
    subprocess.check_call(cmd, shell=True)

    shutil.copy2(TAURI / "target" / "release" / "sheet-omega.exe", DIST / "Sheet-Omega.exe")

    # 4. Build NSIS Setup installer
    nsis = pathlib.Path(os.environ["LOCALAPPDATA"]) / "tauri" / "NSIS" / "makensis.exe"
    assert nsis.exists(), f"Missing NSIS compiler: {nsis}"
    subprocess.check_call([str(nsis), str(DESK / "installer" / "sheet-omega.nsi")])
    print("Built desktop EXE & Setup installer in", DIST)
finally:
    if dist_web.exists():
        shutil.rmtree(dist_web, ignore_errors=True)
