FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY . /src
ENV STANDALONE=1 API_ORIGIN=http://api:8000 NEXT_TELEMETRY_DISABLED=1
RUN --mount=type=secret,id=ca --mount=type=tmpfs,target=/work \
    set -e; if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; \
    cd /work && cp -R /src/. . && npm ci --cache /work/.npm && npm run build && \
    cp -R .next/standalone/. /app/ && cp -R .next/static /app/.next/static
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build --chown=node /app/ ./
USER node
ENV HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
CMD ["node","server.js"]
