# Etapa 1: Build
FROM node:22.13.0-alpine AS builder
WORKDIR /app

# Instala dependencias necesarias para paquetes nativos (como Prisma)
RUN apk add --no-cache python3 make g++

# Copia solo los archivos necesarios para instalar dependencias y compilar
COPY tsconfig.json nest-cli.json ./
COPY tsconfig.build.json ./
COPY package.json ./
COPY yarn.lock ./
RUN yarn install --frozen-lockfile || yarn install

# Copia el resto del código fuente
COPY . .

# Genera Prisma y build de la app
RUN npx prisma generate
RUN npx prisma migrate deploy || true
RUN yarn build

ARG BUILD_SCRIPT=build:gateway
RUN yarn $BUILD_SCRIPT

# Etapa 2: Producción
FROM node:22.13.0-alpine


WORKDIR /app

# Solo si usas Prisma en producción, instala dependencias nativas mínimas
RUN apk add --no-cache openssl

# Copia solo lo necesario desde el builder
COPY --from=builder /app/package.json ./
# COPY --from=builder /app/yarn.lock ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/.env ./.env
COPY --from=builder /app/.env.common ./.env.common

ENV NODE_ENV=production

# Limpieza de cache de yarn (opcional)
RUN yarn cache clean

# Elimina archivos innecesarios (opcional)
RUN rm -rf /app/.git /app/test /app/tests /app/src

# Usa variable para el comando de inicio
ENV START_CMD="node dist/apps/gateway/main.js"
CMD sh -c "$START_CMD"

EXPOSE 3000
