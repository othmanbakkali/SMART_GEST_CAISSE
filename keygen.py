"""
SMART Caisse - Générateur de Clés d'Activation
==============================================
Cet utilitaire génère la clé d'activation pour une machine donnée
à partir de son adresse MAC en utilisant l'algorithme SHA-256.

Usage:
  - Lancez simplement le programme (sans arguments) pour obtenir la clé
    de la machine locale.
  - Vous pouvez aussi saisir manuellement une adresse MAC pour générer
    la clé d'une autre machine.
"""

import hashlib
import uuid
import sys

SALT = "smart_caisse_salt_secret_key_2026"
TRIAL_LIMIT = 20


def get_local_mac() -> str:
    """Return the primary MAC address of the local machine."""
    mac_int = uuid.getnode()
    mac_hex = ':'.join(f'{(mac_int >> (8 * i)) & 0xff:02x}' for i in reversed(range(6)))
    return mac_hex.upper()


def generate_key(hardware_id: str) -> str:
    """Generate a deterministic 16-char activation key from hardware_id + salt."""
    raw = f"{hardware_id.strip().upper()}{SALT}"
    digest = hashlib.sha256(raw.encode('utf-8')).hexdigest().upper()
    return f"{digest[0:4]}-{digest[4:8]}-{digest[8:12]}-{digest[12:16]}"


def banner():
    print("=" * 58)
    print("    SMART Caisse - Generateur de Cles d'Activation")
    print("=" * 58)
    print()


def main():
    banner()

    mode = None
    if len(sys.argv) > 1:
        mode = sys.argv[1].strip().upper()

    # Mode automatique : clé pour la machine locale
    local_mac = get_local_mac()
    local_key = generate_key(local_mac)

    print(f"  [MAC] Adresse MAC locale       : {local_mac}")
    print(f"  [KEY] Cle d'activation locale  : {local_key}")
    print()

    # Demander si on veut générer pour une autre MAC
    while True:
        answer = input("  Generer une cle pour une autre adresse MAC ? (o/N) : ").strip().lower()
        if answer in ('o', 'oui', 'y', 'yes'):
            custom_mac = input("  Entrez l'adresse MAC (ex: AA:BB:CC:DD:EE:FF) : ").strip()
            if not custom_mac:
                print("  [WARN] Adresse MAC vide, operation annulee.\n")
                break
            custom_key = generate_key(custom_mac)
            print()
            print(f"  [MAC] Adresse MAC saisie       : {custom_mac.upper()}")
            print(f"  [KEY] Cle d'activation generee : {custom_key}")
            print()
        else:
            break

    print()
    print("  Communiquez la cle d'activation a votre client pour")
    print("  debloquer l'application SMART Caisse.")
    print()
    input("  Appuyez sur Entree pour quitter...")


if __name__ == "__main__":
    main()
