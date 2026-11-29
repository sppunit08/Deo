#!/bin/sh
# Retained for reference — not used in the Docker image (which runs node server/index.js directly).
# This entrypoint is provided for setups that add an external Nginx reverse-proxy layer.
set -eu
export PORT="${PORT:-3000}"
exec node /app/server/index.js
