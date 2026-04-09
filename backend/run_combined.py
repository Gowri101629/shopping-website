import os
import socket
import subprocess
import sys


def find_free_port(host, start_port, end_port):
    for port in range(start_port, end_port + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
                return port
            except OSError:
                continue
    raise RuntimeError("No free port found for the combined server.")


def main():
    host = os.environ.get("DJANGO_HOST", "127.0.0.1")
    port = int(os.environ.get("DJANGO_PORT", "8001"))
    free_port = find_free_port(host, port, port + 20)

    print(f"Starting combined Django app at http://{host}:{free_port}/", flush=True)
    raise SystemExit(
        subprocess.call(
            [sys.executable, "manage.py", "runserver", f"{host}:{free_port}"],
            env=os.environ.copy(),
        )
    )


if __name__ == "__main__":
    main()
