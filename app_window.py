import os
import sys
import uuid
import hashlib
import threading
import http.server
import socketserver
import socket
import ctypes
import webbrowser
import webview

PORT = 8123
SALT = "smart_caisse_salt_secret_key_2026"
LICENSE_FILE = os.path.join(os.path.expanduser("~"), ".smart_caisse_license")


def check_webview2_installed():
    """Check if Microsoft Edge WebView2 Runtime is installed in the system registry."""
    if sys.platform != "win32":
        return True
    
    import winreg
    paths = [
        (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"),
        (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"),
        (winreg.HKEY_CURRENT_USER, r"Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}")
    ]
    
    for hkey, subkey in paths:
        try:
            with winreg.OpenKey(hkey, subkey, 0, winreg.KEY_READ) as key:
                val, _ = winreg.QueryValueEx(key, "pv")
                if val and val.strip() and val != "0.0.0.0":
                    return True
        except OSError:
            continue
            
    return False


class LocalHTTPServer(socketserver.TCPServer):
    allow_reuse_address = True


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        try:
            return socket.gethostbyname(socket.gethostname())
        except Exception:
            return "127.0.0.1"


def start_server(web_dir):
    os.chdir(web_dir)
    handler = http.server.SimpleHTTPRequestHandler
    httpd = LocalHTTPServer(("", PORT), handler)
    local_ip = get_local_ip()
    print(f"==================================================================")
    print(f"  Serveur SMART Caisse actif !")
    print(f"  - Acces local sur ce PC : http://127.0.0.1:{PORT}")
    print(f"  - Acces reseau (depuis smartphone/tablette) : http://{local_ip}:{PORT}")
    print(f"==================================================================")
    httpd.serve_forever()


def get_primary_mac():
    """Return the primary MAC address as a clean hex string."""
    try:
        # Use uuid.getnode() which reads the real hardware MAC
        mac_int = uuid.getnode()
        mac_hex = ':'.join(f'{(mac_int >> (8 * i)) & 0xff:02x}' for i in reversed(range(6)))
        return mac_hex.upper()
    except Exception:
        return "00:00:00:00:00:00"


def generate_key(hardware_id: str) -> str:
    """Generate a deterministic 16-char activation key from hardware_id + salt."""
    raw = f"{hardware_id.upper()}{SALT}"
    digest = hashlib.sha256(raw.encode()).hexdigest().upper()
    # Format as XXXX-XXXX-XXXX-XXXX
    return f"{digest[0:4]}-{digest[4:8]}-{digest[8:12]}-{digest[12:16]}"


class Api:
    """Bridge class exposed to JavaScript via window.pywebview.api.*"""

    def get_mac_address(self):
        return get_primary_mac()

    def get_expected_key(self):
        """Return the valid activation key for this machine."""
        return generate_key(get_primary_mac())

    def read_activation(self):
        """Read activation key from persistent file on disk."""
        try:
            if os.path.exists(LICENSE_FILE):
                with open(LICENSE_FILE, "r", encoding="utf-8") as f:
                    return f.read().strip()
        except Exception:
            pass
        return ""

    def write_activation(self, key):
        """Persist activation key to disk."""
        try:
            with open(LICENSE_FILE, "w", encoding="utf-8") as f:
                f.write(key.strip())
            return True
        except Exception:
            return False


if __name__ == "__main__":
    # Vérifier si le runtime WebView2 est installé avant de démarrer
    if not check_webview2_installed():
        msg = (
            "Le composant 'Microsoft Edge WebView2 Runtime' est requis pour exécuter cette application sur Windows.\n\n"
            "Ce composant est absent de votre système (courant sur Windows 7).\n\n"
            "Voulez-vous ouvrir la page de téléchargement officielle pour l'installer maintenant ?"
        )
        # MB_YESNO = 4, MB_ICONWARNING = 0x30, IDYES = 6
        res = ctypes.windll.user32.MessageBoxW(0, msg, "Composant Requis - WebView2", 0x30 | 4)
        if res == 6:  # L'utilisateur a cliqué sur "Oui"
            webbrowser.open("https://developer.microsoft.com/microsoft-edge/webview2/consumer/")
        sys.exit(1)

    if hasattr(sys, '_MEIPASS'):
        web_dir = os.path.join(sys._MEIPASS, 'web')
    else:
        web_dir = os.path.abspath(os.path.dirname(__file__))

    server_thread = threading.Thread(target=start_server, args=(web_dir,), daemon=True)
    server_thread.start()

    api = Api()

    webview.create_window(
        title="SMART Caisse",
        url=f"http://127.0.0.1:{PORT}",
        width=1280,
        height=800,
        resizable=True,
        confirm_close=True,
        js_api=api
    )
    # Enable persistent storage (localStorage, cookies)
    storage_dir = os.path.join(os.path.expanduser("~"), ".smart_caisse_storage")
    if not os.path.exists(storage_dir):
        try:
            os.makedirs(storage_dir, exist_ok=True)
        except Exception:
            pass

    webview.start(private_mode=False, storage_path=storage_dir)
