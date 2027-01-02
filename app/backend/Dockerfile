
# Stage 1: Build dependencies
FROM node:26.15-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev && npm cache clean --force

# Stage 2: Production
FROM gcr.io/distroless/nodejs26-debian13:nonroot AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY --from=build --chown=nonroot:nonroot /app/node_modules ./node_modules
COPY --chown=nonroot:nonroot . .

EXPOSE 5000

CMD ["server.js"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["/nodejs/bin/node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||5000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
