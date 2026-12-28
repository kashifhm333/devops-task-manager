FROM node:26.15-bookworm-slim AS build 

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=production && npm cache clean --force


FROM gcr.io/distroless/nodejs26-debian13:nonroot AS production

#  i dont need to create the non root user because the image is distroless with the nonroot setup
# RUN addgroup -S appgroup && adduser -S appuser appgroup

WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY . .

CMD ["server.js"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||5000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

