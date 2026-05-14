FROM node:20-alpine AS frontend-builder
WORKDIR /build
COPY frontend/package.json /build/
RUN npm install
COPY frontend/ /build/
RUN npm run build

FROM node:20-alpine
RUN apk add --no-cache tini && mkdir -p /data
WORKDIR /app
COPY backend/package.json /app/
RUN npm install --omit=dev
COPY backend/ /app/
COPY --from=frontend-builder /build/dist /app/public
EXPOSE 3000
ENV NODE_ENV=production
ENV DB_PATH=/data/agendawork.db
VOLUME /data
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.js"]
