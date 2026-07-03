import os
import subprocess
import sys
import shutil

def run_command(cmd, shell=True):
    print(f"Running: {cmd}")
    res = subprocess.run(cmd, shell=shell)
    if res.returncode != 0:
        print(f"Command failed with exit code: {res.returncode}")
        sys.exit(res.returncode)

if __name__ == "__main__":
    # 1. Install packaging dependencies
    print("Installing build dependencies (pywebview, pyinstaller)...")
    run_command([sys.executable, "-m", "pip", "install", "pywebview", "pyinstaller"], shell=False)

    # 2. Clean previous build artifacts if they exist
    print("Cleaning previous builds...")
    for folder in ["build", "dist"]:
        if os.path.exists(folder):
            shutil.rmtree(folder)
            
    is_64bit = sys.maxsize > 2**32
    arch = "x64" if is_64bit else "x86"
    app_name = f"SMART_Caisse_{arch}"

    # 3. Execute PyInstaller compilation
    print(f"Compiling PWA into a single Windows {arch} executable...")
    # Add files individually to avoid packing build, dist, or node_modules folders
    pyinstaller_cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--clean",
        "--noconfirm",
        "--onefile",
        "--windowed",
        f"--name={app_name}",
        "--add-data=index.html;web",
        "--add-data=app.js;web",
        "--add-data=styles.css;web",
        "--add-data=manifest.webmanifest;web",
        "--add-data=icon.svg;web",
        "--add-data=sw.js;web",
        "--add-data=lib;web/lib",
        "app_window.py"
    ]
    run_command(pyinstaller_cmd, shell=False)

    # 4. Copy the compiled executable to the root workspace
    compiled_exe = os.path.join("dist", f"{app_name}.exe")
    dest_exe = f"{app_name}.exe"
    if os.path.exists(compiled_exe):
        shutil.copy(compiled_exe, dest_exe)
        print(f"\nSUCCESS: {dest_exe} has been compiled and copied to the root directory.")
    else:
        print(f"\nERROR: Compilation completed but executable was not found at {compiled_exe}.")
        sys.exit(1)
