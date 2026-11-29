FROM node:22-alpine

WORKDIR /app

# Copy zero-dependency Node server (serves static files + optional /api/* proxy)
COPY server ./server

# Copy static frontend assets
COPY index.html ./index.html
COPY css ./css
COPY js ./js
COPY assets ./assets

# Node built-ins only — no npm install needed
ENV PORT=3000
EXPOSE 3000

CMD ["node", "server/index.js"]
