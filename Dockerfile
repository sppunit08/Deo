FROM node:22-alpine

# Install Nginx and envsubst (gettext) for runtime PORT substitution
RUN apk add --no-cache nginx gettext

WORKDIR /app

# Copy optional zero-dependency backend proxy
COPY server ./server

# Copy static Deo frontend into Nginx web root
COPY index.html /app/public/index.html
COPY css /app/public/css
COPY js /app/public/js
COPY assets /app/public/assets

# Copy Nginx template and startup entrypoint
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && mkdir -p /run/nginx

ENV PORT=3000
EXPOSE 3000

CMD ["/entrypoint.sh"]
