# Configuración Cloudflare Tunnel

Esta guía te ayudará a configurar Cloudflare Tunnel para exponer tu PocketBase al internet de forma segura.

## Prerrequisitos

1. ✅ Cuenta de Cloudflare (gratis)
2. ✅ Un dominio configurado en Cloudflare
3. ✅ PocketBase corriendo en tu Mini PC

---

## Paso 1: Instalar cloudflared

### Windows

**Opción A: Usando winget**
```powershell
winget install --id Cloudflare.cloudflared
```

**Opción B: Descarga manual**
1. Descarga desde: https://github.com/cloudflare/cloudflared/releases/latest
2. Descarga `cloudflared-windows-amd64.exe`
3. Renombra a `cloudflared.exe`
4. Mueve a `C:\Program Files\cloudflared\`
5. Agrega a PATH

**Verificar instalación:**
```powershell
cloudflared version
```

---

## Paso 2: Autenticar con Cloudflare

```powershell
cloudflared tunnel login
```

Esto abrirá tu navegador. Selecciona el dominio que quieres usar.

Se creará un archivo de certificado en:
```
C:\Users\<TU_USUARIO>\.cloudflared\cert.pem
```

---

## Paso 3: Crear el Túnel

```powershell
cloudflared tunnel create pos-system
```

**Salida esperada:**
```
Tunnel credentials written to C:\Users\<USER>\.cloudflared\<TUNNEL-ID>.json
Created tunnel pos-system with id <TUNNEL-ID>
```

⚠️ **IMPORTANTE:** Guarda el `<TUNNEL-ID>`, lo necesitarás después.

---

## Paso 4: Configurar DNS

### Opción A: Desde la línea de comandos

```powershell
cloudflared tunnel route dns pos-system api.tu-dominio.com
```

### Opción B: Manual desde Cloudflare Dashboard

1. Ve a tu dominio en Cloudflare Dashboard
2. Ve a **DNS**
3. Agrega un registro CNAME:
   - **Name:** `api`
   - **Target:** `<TUNNEL-ID>.cfargd.com`
   - **Proxy status:** Proxied (naranja)

---

## Paso 5: Crear Archivo de Configuración

Crea el archivo: `C:\Users\<TU_USUARIO>\.cloudflared\config.yml`

```yaml
tunnel: <TUNNEL-ID>
credentials-file: C:\Users\<TU_USUARIO>\.cloudflared\<TUNNEL-ID>.json

ingress:
  # Ruta para PocketBase API
  - hostname: api.tu-dominio.com
    service: http://localhost:8090
  
  # Catch-all rule (siempre debe ser el último)
  - service: http_status:404
```

**Reemplaza:**
- `<TUNNEL-ID>` con tu tunnel ID real
- `<TU_USUARIO>` con tu nombre de usuario de Windows
- `tu-dominio.com` con tu dominio real

---

## Paso 6: Probar el Túnel

```powershell
cloudflared tunnel run pos-system
```

**Si todo está bien, verás:**
```
2026-02-10 21:00:00 INF Connection established
2026-02-10 21:00:00 INF Registered tunnel connection
```

Prueba accediendo a: `https://api.tu-dominio.com/api/health`

Deberías ver una respuesta de PocketBase.

---

## Paso 7: Instalar como Servicio de Windows

Para que el túnel se inicie automáticamente con Windows:

```powershell
# Instalar servicio
cloudflared service install

# Iniciar servicio
cloudflared service start

# Verificar estado
Get-Service cloudflared
```

**Comandos útiles:**
```powershell
# Detener
cloudflared service stop

# Reiniciar
cloudflared service restart

# Desinstalar
cloudflared service uninstall
```

---

## Paso 8: Configurar App Móvil Flutter

En tu app Flutter, cambia la URL de conexión:

```dart
// lib/core/services/pocketbase_service.dart
final pb = PocketBase('https://api.tu-dominio.com');
```

---

## Seguridad Adicional (Recomendado)

### 1. Limitar acceso por país

En Cloudflare Dashboard:
- Ve a **Security > WAF**
- Crea una regla para permitir solo México (o tu país)

### 2. Rate Limiting

```
Security > WAF > Rate limiting rules
→ Limitar a 100 requests/minuto por IP
```

### 3. Activar Bot Fight Mode

```
Security > Bots
→ Enable "Bot Fight Mode"
```

---

## Troubleshooting

### Error: "tunnel credentials file doesn't exist"

```powershell
# Verifica que el archivo existe
dir C:\Users\<USER>\.cloudflared\*.json
```

### Error: "failed to sufficiently increase receive buffer size"

```powershell
# Ejecutar como Administrador
```

### El túnel no conecta

1. Verifica que PocketBase esté corriendo: `http://localhost:8090`
2. Verifica el firewall de Windows
3. Revisa logs: `cloudflared tunnel --loglevel debug run pos-system`

### DNS no resuelve

- Espera 5-10 minutos para propagación DNS
- Limpia caché DNS: `ipconfig /flushdns`

---

## Monitoreo

### Ver conexiones activas

```powershell
cloudflared tunnel info pos-system
```

### Ver logs en tiempo real

```powershell
# Si está como servicio
Get-Content "C:\Windows\System32\config\systemprofile\.cloudflared\tunnel.log" -Wait
```

---

## Backup y Recuperación

**Archivos importantes a respaldar:**
```
C:\Users\<USER>\.cloudflared\cert.pem
C:\Users\<USER>\.cloudflared\<TUNNEL-ID>.json
C:\Users\<USER>\.cloudflared\config.yml
```

**Para restaurar en otra máquina:**
1. Instala cloudflared
2. Copia los 3 archivos anteriores
3. Ejecuta: `cloudflared service install`

---

## Costos

✅ **100% GRATIS** para uso personal  
✅ Sin límite de ancho de banda  
✅ Sin límite de tráfico  

---

## Próximos Pasos

Una vez configurado el túnel:

1. ✅ Actualiza la URL en tu app Flutter
2. ✅ Prueba crear una venta desde la app móvil
3. ✅ Verifica en el Dashboard web que se sincronizó
4. ✅ Configura un dominio más corto si quieres (ejemplo: `pos.tudominio.com` en lugar de `api.tudominio.com`)

---

## Recursos Adicionales

- [Documentación oficial](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
- [Ejemplos de configuración](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/tunnel-guide/)
