#!/bin/sh
set -eu

export PORT="${PORT:-3000}"

# Render Nginx template with runtime PORT (supports Docker Compose and Render)
envsubst '${PORT}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

# Start lightweight optional metadata-only backend adapter on internal port 3001
API_ONLY=true PORT=3001 node /app/server/index.js &

# Run Nginx in foreground
exec nginx -g 'daemon off;'
