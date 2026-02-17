# Configuración de Colecciones en PocketBase

Esta guía te ayudará a crear todas las colecciones manualmente en el Admin UI de PocketBase.

## 1. Colección: categorias

**Settings:**
- Name: `categorias`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| nombre | Text | ✅ | - |
| color | Text | ❌ | Default: `#3B82F6` |
| icono | Text | ❌ | Ejemplo: `shopping-cart` |

**API Rules:**
- List: `@request.auth.id != ""`
- View: `@request.auth.id != ""`
- Create: `@request.auth.role = "admin"`
- Update: `@request.auth.role = "admin"`
- Delete: `@request.auth.role = "admin"`

---

## 2. Colección: productos

**Settings:**
- Name: `productos`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| nombre | Text | ✅ | Min: 2, Max: 200 |
| descripcion | Text | ❌ | Max: 500 |
| codigo_qr | Text | ✅ | Unique: ✅, Pattern: `^[A-Z0-9-]+$` |
| codigo_barras | Text | ❌ | - |
| sku | Text | ❌ | Unique: ✅ |
| precio_compra | Number | ✅ | Min: 0 |
| precio_venta | Number | ✅ | Min: 0 |
| stock | Number | ✅ | Min: 0, Default: 0 |
| stock_minimo | Number | ✅ | Min: 0, Default: 5 |
| categoria | Relation | ❌ | Collection: `categorias`, Single |
| imagen | File | ❌ | Max files: 1, Max size: 5MB |
| activo | Bool | ✅ | Default: true |

**Indexes:**
- `idx_codigo_qr` on `codigo_qr`
- `idx_nombre` on `nombre`

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create/Update/Delete: `@request.auth.role = "admin" || @request.auth.role = "vendedor"`

---

## 3. Colección: clientes

**Settings:**
- Name: `clientes`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| nombre | Text | ✅ | Min: 2, Max: 200 |
| telefono | Text | ❌ | Pattern: `^[0-9]{10}$` |
| email | Email | ❌ | - |
| direccion | Text | ❌ | - |
| limite_credito | Number | ✅ | Min: 0, Default: 0 |
| credito_disponible | Number | ✅ | Min: 0, Default: 0 |
| saldo_pendiente | Number | ✅ | Min: 0, Default: 0 |
| activo | Bool | ✅ | Default: true |
| notas | Text | ❌ | - |

**API Rules:**
- List/View/Create/Update: `@request.auth.id != ""`
- Delete: `@request.auth.role = "admin"`

---

## 4. Colección: ventas

**Settings:**
- Name: `ventas`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| folio | Text | ✅ | Unique: ✅, Pattern: `^V-[0-9]{6}$` |
| fecha | Date | ✅ | - |
| subtotal | Number | ✅ | Min: 0 |
| impuestos | Number | ✅ | Min: 0, Default: 0 |
| descuento | Number | ✅ | Min: 0, Default: 0 |
| total | Number | ✅ | Min: 0 |
| total_pagado | Number | ✅ | Min: 0, Default: 0 |
| saldo_pendiente | Number | ✅ | Min: 0 |
| estado | Select | ✅ | Values: `completada`, `pendiente_pago`, `cancelada` |
| vendedor | Relation | ✅ | Collection: `users`, Single |
| cliente | Relation | ❌ | Collection: `clientes`, Single |
| notas | Text | ❌ | - |

**Indexes:**
- `idx_folio` on `folio`
- `idx_fecha` on `fecha`
- `idx_vendedor` on `vendedor`

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create: `@request.auth.id != "" && @request.data.vendedor = @request.auth.id`
- Update: `@request.auth.role = "admin" || vendedor = @request.auth.id`
- Delete: `@request.auth.role = "admin"`

---

## 5. Colección: ventas_items

**Settings:**
- Name: `ventas_items`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| venta | Relation | ✅ | Collection: `ventas`, Single, Cascade delete |
| producto | Relation | ✅ | Collection: `productos`, Single |
| cantidad | Number | ✅ | Min: 1 |
| precio_unitario | Number | ✅ | Min: 0 |
| subtotal | Number | ✅ | Min: 0 |

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create/Update/Delete: `@request.auth.id != ""`

---

## 6. Colección: pagos

**Settings:**
- Name: `pagos`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| venta | Relation | ✅ | Collection: `ventas`, Single |
| fecha | Date | ✅ | - |
| monto | Number | ✅ | Min: 0 |
| metodo_pago | Select | ✅ | Values: `efectivo`, `tarjeta`, `transferencia` |
| referencia | Text | ❌ | Max: 100 |
| comprobante | File | ❌ | Max files: 1, Max size: 5MB |
| notas | Text | ❌ | - |

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create/Update: `@request.auth.id != ""`
- Delete: `@request.auth.role = "admin"`

---

## 7. Colección: creditos

**Settings:**
- Name: `creditos`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| cliente | Relation | ✅ | Collection: `clientes`, Single |
| venta | Relation | ❌ | Collection: `ventas`, Single |
| tipo | Select | ✅ | Values: `cargo`, `abono` |
| monto | Number | ✅ | Min: 0 |
| saldo_anterior | Number | ✅ | Min: 0 |
| saldo_nuevo | Number | ✅ | Min: 0 |
| notas | Text | ❌ | - |

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create: `@request.auth.id != ""`
- Update/Delete: `@request.auth.role = "admin"`

---

## 8. Colección: notificaciones

**Settings:**
- Name: `notificaciones`
- Type: Base collection

**Fields:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| tipo | Select | ✅ | Values: `restock`, `pago_vencido`, `limite_credito` |
| prioridad | Select | ✅ | Values: `baja`, `media`, `alta` |
| titulo | Text | ✅ | Max: 200 |
| mensaje | Text | ✅ | Max: 500 |
| leida | Bool | ✅ | Default: false |
| entidad_id | Text | ❌ | - |
| entidad_tipo | Select | ❌ | Values: `producto`, `cliente`, `venta` |

**API Rules:**
- List/View: `@request.auth.id != ""`
- Create: System only (empty rules)
- Update: `@request.auth.id != "" && @request.data.leida:isset = true`
- Delete: `@request.auth.role = "admin"`

---

## 9. Modificar Colección: users (built-in)

**Agregar campos personalizados:**

| Name | Type | Required | Options |
|------|------|----------|---------|
| nombre_completo | Text | ✅ | Min: 2, Max: 200 |
| role | Select | ✅ | Values: `admin`, `vendedor`, Default: `vendedor` |
| comision_porcentaje | Number | ❌ | Min: 0, Max: 100, Default: 0 |

**API Rules (modificar):**
- List/View: `@request.auth.id != ""`
- Update: `@request.auth.id = id || @request.auth.role = "admin"`

---

## Datos de Prueba

Después de crear las colecciones, puedes agregar datos de prueba:

### Categorías
```json
{"nombre": "Bebidas", "color": "#3B82F6", "icono": "beer"}
{"nombre": "Snacks", "color": "#F59E0B", "icono": "cookie"}
{"nombre": "Abarrotes", "color": "#10B981", "icono": "shopping-bag"}
```

### Productos
```json
{
  "nombre": "Coca Cola 600ml",
  "codigo_qr": "CC-600",
  "precio_compra": 10,
  "precio_venta": 20,
  "stock": 50,
  "stock_minimo": 10,
  "activo": true
}
```

### Clientes
```json
{
  "nombre": "Cliente de Prueba",
  "telefono": "5512345678",
  "limite_credito": 1000,
  "credito_disponible": 1000,
  "saldo_pendiente": 0,
  "activo": true
}
```

---

## Verificación

Una vez creadas todas las colecciones, verifica:

✅ 9 colecciones totales (8 nuevas + users modificado)  
✅ Relaciones correctamente configuradas  
✅ Reglas de API establecidas  
✅ Índices creados para optimización  

Puedes exportar el esquema completo desde **Settings > Export collections** para respaldo.
