# Sistema POS Local

Sistema punto de venta completo auto-alojado con gestión de inventario, ventas, clientes, crédito y múltiples vendedores.

## 🏗️ Arquitectura

- **Backend:** PocketBase (SQLite)
- **App Móvil:** Flutter (iOS/Android)
- **Dashboard Web:** Next.js + Tailwind CSS
- **Conectividad:** Cloudflare Tunnel

## 📁 Estructura del Proyecto

```
POS/
├── backend/                    # PocketBase
│   ├── docker-compose.yml
│   ├── COLLECTIONS_SETUP.md
│   └── README.md
├── mobile_app/                 # Flutter
│   └── (próximamente)
├── dashboard/                  # Next.js
│   └── (próximamente)
└── docs/                       # Documentación
    └── cloudflare-setup.md
```

## 🚀 Inicio Rápido

### 1. Backend (PocketBase)

```bash
cd backend
docker-compose up -d
```

Accede a: `http://localhost:8090/_/`

Sigue las instrucciones en `backend/COLLECTIONS_SETUP.md` para configurar las colecciones.

### 2. App Móvil (Flutter)

_(En desarrollo)_

### 3. Dashboard Web (Next.js)

_(En desarrollo)_

## ✨ Características

### Core
- ✅ Control de inventario con alertas de restock
- ✅ Gestión de múltiples vendedores
- ✅ Scanner de códigos QR
- ✅ Sistema de crédito a clientes
- ✅ Pagos múltiples por venta (efectivo/tarjeta/transferencia)
- ✅ Generación de recibos PDF
- ✅ Dashboard con reportes completos
- ✅ Sistema de notificaciones

### Reportes
- Productos más/menos vendidos
- Ventas por vendedor
- Gráficas de tendencias
- Exportación a Excel

### Notificaciones
- Alertas de restock automático
- Avisos de pagos pendientes
- Alertas de límite de crédito

## 📚 Documentación

- [Backend Setup](backend/README.md)
- [Configuración de Colecciones](backend/COLLECTIONS_SETUP.md)
- [Cloudflare Tunnel](docs/cloudflare-setup.md)

## 🛠️ Tecnologías

**Backend:**
- PocketBase 0.21+
- SQLite
- Docker

**Mobile:**
- Flutter 3.x
- Riverpod (State Management)
- QR Scanner
- PDF Generation

**Dashboard:**
- Next.js 14
- TypeScript
- Tailwind CSS
- Recharts
- Shadcn/ui

## 📝 Licencia

Uso personal - Todos los derechos reservados

## 🤝 Soporte

Para preguntas o problemas, consulta la documentación en la carpeta `docs/`.
