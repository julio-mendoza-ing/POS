import PocketBase from 'pocketbase';

// Inicializar PocketBase
const pb = new PocketBase('http://localhost:8090');

// Deshabilitar auto-cancel para evitar que se cancelen requests duplicados
pb.autoCancellation(false);

export default pb;

// Tipos para las colecciones
export interface Producto {
    id: string;
    nombre: string;
    descripcion?: string;
    codigo_qr: string;
    codigo_barras?: string;
    sku?: string;
    precio_compra: number;
    precio_venta: number;
    stock: number;
    stock_minimo: number;
    categoria?: string;
    imagen?: string;
    activo: boolean;
    created: string;
    updated: string;
}

export interface Categoria {
    id: string;
    nombre: string;
    color?: string;
    icono?: string;
}

export interface Cliente {
    id: string;
    nombre: string;
    telefono?: string;
    email?: string;
    direccion?: string;
    limite_credito: number;
    credito_disponible: number;
    saldo_pendiente: number;
    activo: boolean;
    notas?: string;
    created: string;
    updated: string;
}

export interface Venta {
    id: string;
    folio: string;
    fecha: string;
    subtotal: number;
    impuestos: number;
    descuento: number;
    total: number;
    total_pagado: number;
    saldo_pendiente: number;
    estado: 'completada' | 'pendiente_pago' | 'cancelada';
    vendedor: string;
    cliente?: string;
    notas?: string;
    created: string;
    updated: string;
}

export interface Pago {
    id: string;
    venta: string;
    fecha: string;
    monto: number;
    metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
    referencia?: string;
    comprobante?: string;
    notas?: string;
}

export interface Notificacion {
    id: string;
    tipo: 'restock' | 'pago_vencido' | 'limite_credito';
    prioridad: 'baja' | 'media' | 'alta';
    titulo: string;
    mensaje: string;
    leida: boolean;
    entidad_id?: string;
    entidad_tipo?: 'producto' | 'cliente' | 'venta';
    created: string;
}
