# Dockerfile para Next.js con pnpm

# Etapa Base
FROM node:18-slim AS base
# Instalar dependencias necesarias para compatibilidad
# RUN apk add --no-cache libc6-compat # No necesario en slim (debian)
WORKDIR /app
# Habilitar corepack para usar pnpm sin instalarlo globalmente en cada paso si se desea, 
# pero aquí lo instalaremos explícitamente para asegurar la versión.
RUN npm install -g pnpm

# Etapa de Dependencias
FROM base AS deps
WORKDIR /app

# Copiar archivos de configuración de paquetes
COPY package.json pnpm-lock.yaml* ./

# Instalar dependencias (usando --frozen-lockfile para asegurar consistencia)
RUN pnpm install --frozen-lockfile

# Etapa de Construcción
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Deshabilitar telemetría de Next.js
ENV NEXT_TELEMETRY_DISABLED 1

# Construir la aplicación
RUN pnpm run build

# Etapa de Producción
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Crear usuario no root para seguridad
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios para standalone mode (optimizado)
COPY --from=builder /app/public ./public

# Configurar permisos
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Copiar el build standalone y static files
# Nota: Next.js standalone mode debe estar activado en next.config.js
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.00.0.0"

CMD ["node", "server.js"]
