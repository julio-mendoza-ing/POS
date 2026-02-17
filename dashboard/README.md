# Dashboard Next.js - Sistema POS Local

## Instalación

### 1. Instalar Dependencias (con pnpm)

```bash
cd dashboard
pnpm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env.local`:

```env
NEXT_PUBLIC_POCKETBASE_URL=http://localhost:8090
```

### 3. Iniciar Servidor de Desarrollo

```bash
pnpm dev
```

### 4. Ejecutar con Docker

```bash
# Desde la raíz del proyecto
docker-compose up --build
```

Accede a: `http://localhost:3000`

---

## Estructura del Proyecto

```
dashboard/
├── app/                        # App Router (Next.js 14)
│   ├── (auth)/                 # Rutas de autenticación
│   │   └── login/
│   ├── (dashboard)/            # Rutas del dashboard
│   │   ├── layout.tsx          # Layout con sidebar
│   │   ├── page.tsx            # Dashboard home
│   │   ├── inventario/
│   │   ├── productos/
│   │   ├── ventas/
│   │   ├── clientes/
│   │   ├── vendedores/
│   │   ├── pagos/
│   │   ├── reportes/
│   │   └── notificaciones/
│   ├── api/                    # API Routes
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                     # Componentes UI base
│   ├── charts/                 # Componentes de gráficas
│   ├── tables/                 # Componentes de tablas
│   ├── notifications/          # Sistema de notificaciones
│   └── receipts/               # Generador de recibos
├── lib/
│   ├── pocketbase.ts           # Cliente PocketBase + tipos
│   └── utils.ts                # Funciones utilitarias
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

---

## Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Iniciar servidor de producción
npm start

# Linter
npm run lint

# Type checking
npm run type-check
```

---

## Configuración de PocketBase

El archivo `lib/pocketbase.ts` ya está configurado para conectarse a PocketBase en `http://localhost:8090`.

Si usas Cloudflare Tunnel, actualiza la URL:

```typescript
const pb = new PocketBase('https://api.tu-dominio.com');
```

---

## Próximos Pasos de Desarrollo

### Fase 1: Autenticación
1. Crear página de login
2. Implementar contexto de autenticación
3. Proteger rutas del dashboard

### Fase 2: Módulos Core
1. **Productos:**
   - CRUD completo
   - Generador de QR
   - Upload de imágenes
   
2. **Inventario:**
   - Vista de stock
   - Alertas de restock
   - Ajustes de inventario

3. **Ventas:**
   - Lista de ventas
   - Detalles con items y pagos
   - Filtros y búsqueda

4. **Clientes:**
   - CRUD de clientes
   - Gestión de crédito
   - Historial de compras

### Fase 3: Dashboard Analytics
1. KPIs principales
2. Gráficas de ventas
3. Reportes exportables

### Fase 4: Notificaciones
1. Centro de notificaciones
2. Badge con contador
3. Acciones rápidas

---

## Integración con Shadcn/ui

Para agregar componentes UI:

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dialog
# etc...
```

---

## Build Para Producción

```bash
npm run build
npm start
```

O despliega en:
- Vercel (recomendado para Next.js)
- Netlify
- Tu propio servidor con PM2

---

## Troubleshooting

**Error de conexión a PocketBase:**
- Verifica que PocketBase esté corriendo en el puerto 8090
- Revisa la URL en `lib/pocketbase.ts`
- Verifica CORS en PocketBase si usas dominios diferentes

**Errores de tipos TypeScript:**
- Ejecuta `npm run type-check`
- Verifica que las interfaces en `lib/pocketbase.ts` coincidan con tu esquema

---

## Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [PocketBase SDK](https://github.com/pocketbase/js-sdk)
- [Shadcn/ui](https://ui.shadcn.com/)
