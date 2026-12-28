#!/bin/sh
cd "$(dirname "$0")/sitio" || exit 1
(sleep 2; open http://127.0.0.1:8810/montaje.html) &
exec python3 servidor.py 8810
