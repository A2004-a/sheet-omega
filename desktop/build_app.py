"""Builds the Windows app and installer, or the Linux packages, into dist/. Run it on that system.

Needs Python 3, Node, Rust and, on Windows, the MSVC build tools and NSIS.
On Linux: libwebkit2gtk-4.1-dev, librsvg2-dev, patchelf, rpm and xdg-utils.
"""
import os, pathlib, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DESK = ROOT / "desktop"
TAURI = DESK / "src-tauri"
DIST = ROOT / "dist"
WEB = DESK / "web-dist"
VERSION = (ROOT / "VERSION").read_text().strip()
WINDOWS = sys.platform == "win32"


def run(cmd, **kw):
    print("RUN:", " ".join(map(str, cmd)), flush=True)
    subprocess.check_call([str(c) for c in cmd], **kw)


def makensis():
    places = [shutil.which("makensis")]
    places += [pathlib.Path(os.environ.get(v, "")) / "NSIS" / "makensis.exe" for v in ("ProgramFiles(x86)", "ProgramFiles")]
    places.append(pathlib.Path(os.environ.get("LOCALAPPDATA", "")) / "tauri" / "NSIS" / "makensis.exe")
    for p in places:
        if p and pathlib.Path(p).exists():
            return p
    sys.exit("NSIS (makensis) was not found.")


DIST.mkdir(exist_ok=True)
shutil.rmtree(WEB, ignore_errors=True)
WEB.mkdir(parents=True)
try:
    shutil.copy2(ROOT / "index.html", WEB)
    for sub in ("assets", "css", "js"):
        shutil.copytree(ROOT / sub, WEB / sub)
    npx = shutil.which("npx") or sys.exit("Node (npx) was not found.")
    build = [npx, "--yes", "@tauri-apps/cli@2", "build", "--ci"]
    if WINDOWS:
        run(build + ["--no-bundle"], cwd=TAURI)
        shutil.copy2(TAURI / "target/release/sheet-omega.exe", DIST / "Sheet-Omega.exe")
        run([makensis(), f"/DAPP_VERSION={VERSION}", DESK / "installer/sheet-omega.nsi"])
    else:
        run(build + ["--bundles", "deb,rpm,appimage"], cwd=TAURI)
        for ext in ("deb", "rpm", "AppImage"):
            made = list((TAURI / "target/release/bundle" / ext.lower()).glob(f"*{VERSION}*.{ext}"))
            assert len(made) == 1, f"expected one .{ext}, found {made}"
            shutil.copy2(made[0], DIST / f"Sheet-Omega.{ext}")
finally:
    shutil.rmtree(WEB, ignore_errors=True)
print("Built", *(f"{p.name} ({p.stat().st_size / 1e6:.1f} MB)" for p in sorted(DIST.iterdir())), sep="\n  ")
