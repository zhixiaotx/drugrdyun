# syntax=docker/dockerfile:1
FROM node:24-alpine

WORKDIR /app

ARG APP_VERSION=1.0.0
ENV NODE_ENV=production
ENV PORT=3000
ENV APP_VERSION=${APP_VERSION}

COPY package.json .npmrc ./
COPY package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund --legacy-peer-deps; fi \
  && npm cache clean --force

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["./node_modules/.bin/tsx", "server.ts"]
