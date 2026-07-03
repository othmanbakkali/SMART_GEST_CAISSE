"""
Script de compilation : keygen.exe
Compile keygen.py en un exécutable Windows autonome avec PyInstaller.
"""
import os
import sys
import shutil
import subprocess


def run(cmd, shell=True):
    print(f"-> {' '.join(cmd) if isinstance(cmd, list) else cmd}")
    result = subprocess.run(cmd, shell=shell)
    if result.returncode != 0:
        print(f"ERREUR : Code de sortie {result.returncode}")
        sys.exit(result.returncode)


if __name__ == "__main__":
    print("=" * 56)
    print("    Build : keygen.exe - SMART Caisse Keygen")
    print("=" * 56)

    print("\n[1/3] Installation de PyInstaller...")
    run([sys.executable, "-m", "pip", "install", "pyinstaller"], shell=False)

    print("\n[2/3] Nettoyage des anciens artifacts...")
    for folder in ["build", "dist"]:
        target = os.path.join(folder, "keygen")
        if os.path.exists(target):
            shutil.rmtree(target)

    print("\n[3/3] Compilation de keygen.exe...")
    run([
        sys.executable, "-m", "PyInstaller",
        "--clean",
        "--noconfirm",
        "--onefile",
        "--console",          # Fenêtre console visible (utilitaire CLI)
        "--name=keygen",
        "keygen.py"
    ], shell=False)

    # Copy to root
    src = os.path.join("dist", "keygen.exe")
    dst = "keygen.exe"
    if os.path.exists(src):
        shutil.copy(src, dst)
        print(f"\n[SUCCESS] keygen.exe copy a la racine du projet.")
        print(f"   Taille : {os.path.getsize(dst) / 1024 / 1024:.1f} MB")
    else:
        print("\n[ERROR] keygen.exe introuvable apres compilation.")
        sys.exit(1)
