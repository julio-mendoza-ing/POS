# Iniciar PocketBase - Windows

## Opción 1: Ejecutable Directo (Recomendado)

### 1. Descargar PocketBase

Descarga la versión para Windows desde:
https://github.com/pocketbase/pocketbase/releases/latest

Busca el archivo: `pocketbase_X.X.X_windows_amd64.zip`

### 2. Extraer y Ejecutar

```powershell
# Extraer el ZIP en la carpeta backend
# Deberías tener: backend/pocketbase.exe

# Ejecutar PocketBase
cd C:\Users\ratam\OneDrive\Escritorio\POS\backend
.\pocketbase.exe serve
```

PocketBase estará disponible en: `http://localhost:8090`

### 3. Acceder al Admin UI

Abre en tu navegador: `http://localhost:8090/_/`

En el primer acceso, te pedirá crear una cuenta de administrador.

---

## Opción 2: Docker (Si Docker Desktop funciona)

Si Docker Desktop está funcionando correctamente:

```powershell
cd C:\Users\ratam\OneDrive\Escritorio\POS\backend
docker compose up -d
```

---

## Troubleshooting Docker

Si tienes problemas con Docker:

1. **Reiniciar Docker Desktop**
   - Cierra Docker Desktop completamente
   - Ábrelo de nuevo como Administrador

2. **Verificar que Docker está corriendo**
   ```powershell
   docker --version
   docker ps
   ```

3. **Limpiar caché de Docker**
   ```powershell
   docker system prune -a
   ```

4. **Usar imagen alternativa**
   
   Edita `docker-compose.yml` y cambia la imagen a:
   ```yaml
   image: alpine:latest
   ```

---

## Recomendación

Para desarrollo local, **usa el ejecutable directo** (Opción 1). Es más simple y no depende de Docker.

Docker es útil para producción o si quieres aislar completamente el servicio.

---

## Próximos Pasos

Una vez que PocketBase esté corriendo:

1. ✅ Accede a `http://localhost:8090/_/`
2. ✅ Crea tu cuenta de administrador
3. ✅ Sigue la guía en `COLLECTIONS_SETUP.md` para crear las colecciones
4. ✅ Prueba el dashboard: `cd ../dashboard && npm install && npm run dev`
