FROM node:20-alpine AS frontend-builder
WORKDIR /build
COPY frontend/package.json /build/
RUN npm install
COPY frontend/index.html /build/
COPY frontend/vite.config.js /build/
COPY frontend/src/ /build/src/
COPY frontend/public/ /build/public/
RUN npm run build

FROM node:20-alpine
RUN apk add --no-cache tini && mkdir -p /data
WORKDIR /app
COPY backend/package.json /app/
RUN npm install --omit=dev
COPY backend/server.js backend/database.js /app/
COPY --from=frontend-builder /build/dist /app/public
EXPOSE 3000
ENV NODE_ENV=production
ENV DB_PATH=/data/agendawork.db
VOLUME /data
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.js"]
