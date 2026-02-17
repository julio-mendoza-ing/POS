# PocketBase Backend - Sistema POS Local

## Inicio Rápido

### Opción 1: Docker (Recomendado)

```bash
# Iniciar PocketBase
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

Accede al Admin UI en: `http://localhost:8090/_/`

### Opción 2: Ejecutable Nativo

1. Descarga PocketBase para Windows desde: https://pocketbase.io/docs/
2. Extrae el ejecutable en esta carpeta
3. Ejecuta:
```bash
./pocketbase.exe serve
```

## Configuración Inicial

### 1. Crear Usuario Administrador

En el primer acceso a `http://localhost:8090/_/`, crea tu cuenta de administrador.

### 2. Importar Esquema de Base de Datos

Opción A: **Importar desde archivo JSON** (próximamente)
- Ve a **Settings > Import collections**
- Importa `pb_schema.json`

Opción B: **Crear manualmente** siguiendo `COLLECTIONS_SETUP.md`

## Estructura de Carpetas

```
backend/
├── docker-compose.yml          # Configuración Docker
├── pb_data/                    # Datos SQLite (auto-generado)
├── pb_migrations/              # Migraciones (auto-generado)
├── pb_schema.json              # Esquema de colecciones
├── COLLECTIONS_SETUP.md        # Guía paso a paso
└── README.md                   # Este archivo
```

## API Endpoints

Una vez configurado, tu API estará disponible en:

- **Base URL:** `http://localhost:8090/api/`
- **Collections:** `/api/collections/{collectionName}/records`
- **Auth:** `/api/collections/users/auth-with-password`

### Ejemplos:

```bash
# Login
curl -X POST http://localhost:8090/api/collections/users/auth-with-password \
  -H "Content-Type: application/json" \
  -d '{"identity":"admin@test.com","password":"password123"}'

# Obtener productos
curl http://localhost:8090/api/collections/productos/records

# Crear producto (requiere auth)
curl -X POST http://localhost:8090/api/collections/productos/records \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Coca Cola","precio_venta":20,"stock":100}'
```

## Configuración para Cloudflare Tunnel

Ver `../docs/cloudflare-setup.md` para exponer PocketBase al internet.

## Backup

Los datos se guardan en `pb_data/`. Para hacer backup:

```bash
# Copiar carpeta pb_data
cp -r pb_data pb_data_backup_$(date +%Y%m%d)
```

## Troubleshooting

**Puerto 8090 ocupado:**
```bash
# Cambiar puerto en docker-compose.yml
ports:
  - "8091:8090"  # Usar 8091 externamente
```

**Permisos en pb_data:**
```bash
# Windows: asegurar que el usuario tenga permisos
icacls pb_data /grant Users:F /t
```
