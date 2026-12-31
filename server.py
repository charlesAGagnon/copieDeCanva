"""Serveur HTTP local léger pour Atelier — Studio de Création d'Affiches."""
from __future__ import annotations

import functools
import http.server
import os
import socket
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DEFAULT_PORT = int(os.environ.get("ATELIER_PORT", "8765"))


class AtelierHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        if os.environ.get("ATELIER_QUIET") != "1":
            super().log_message(format, *args)


def find_free_port(preferred: int) -> int:
    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return 0


def main() -> None:
    open_browser = "--no-browser" not in sys.argv
    port = find_free_port(DEFAULT_PORT)
    handler = functools.partial(AtelierHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    actual_port = server.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/"
    print(f"Atelier est lancé sur {url}")
    print("Appuyez sur Ctrl+C pour arrêter le serveur.")
    if open_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt d'Atelier.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
