import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
    try {
        // Auth
        try {
            await pb.admins.authWithPassword('admin@pos.local', 'admin123456');
        } catch (e) {
            await pb.collection('_superusers').authWithPassword('admin@pos.local', 'admin123456');
        }
        console.log('✅ Auth OK');

        // Resolve users ID
        const users = await pb.collections.getOne('users');
        console.log('✅ Users ID:', users.id);

        const clientes = await pb.collections.getOne('clientes');
        console.log('✅ Clientes ID:', clientes.id);

        // Define ventas
        const ventas = {
            name: 'ventas',
            type: 'base',
            schema: [
                { name: 'folio', type: 'text', required: true, options: { pattern: '^V-[0-9]{6}$' } },
                { name: 'fecha', type: 'date', required: true, options: {} },
                { name: 'subtotal', type: 'number', required: true, options: { min: 0 } },
                { name: 'impuestos', type: 'number', required: true, options: { min: 0 } },
                { name: 'descuento', type: 'number', required: true, options: { min: 0 } },
                { name: 'total', type: 'number', required: true, options: { min: 0 } },
                { name: 'total_pagado', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_pendiente', type: 'number', required: true, options: { min: 0 } },
                { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'], maxSelect: 1 } },
                { name: 'vendedor', type: 'relation', required: true, options: { collectionId: users.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'cliente', type: 'relation', required: false, options: { collectionId: clientes.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ],
            indexes: ['CREATE UNIQUE INDEX idx_folio ON ventas (folio)', 'CREATE INDEX idx_fecha ON ventas (fecha)']
        };

        try {
            await pb.collections.create(ventas);
            console.log('✅ Ventas created');
        } catch (e) {
            console.log('⚠️ Ventas create/check:', e.message);
        }

        // Now ventas exists, get its ID for relation
        const ventasCol = await pb.collections.getOne('ventas');
        const productosCol = await pb.collections.getOne('productos');

        // Ventas Items
        const ventasItems = {
            name: 'ventas_items',
            type: 'base',
            schema: [
                { name: 'venta', type: 'relation', required: true, options: { collectionId: ventasCol.id, cascadeDelete: true, maxSelect: 1 } },
                { name: 'producto', type: 'relation', required: true, options: { collectionId: productosCol.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'cantidad', type: 'number', required: true, options: { min: 1 } },
                { name: 'precio_unitario', type: 'number', required: true, options: { min: 0 } },
                { name: 'subtotal', type: 'number', required: true, options: { min: 0 } }
            ]
        };

        try {
            await pb.collections.create(ventasItems);
            console.log('✅ Ventas Items created');
        } catch (e) {
            console.log('⚠️ Ventas Items create/check:', e.message);
        }

        // Pagos
        const pagos = {
            name: 'pagos',
            type: 'base',
            schema: [
                { name: 'venta', type: 'relation', required: true, options: { collectionId: ventasCol.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'fecha', type: 'date', required: true, options: {} },
                { name: 'monto', type: 'number', required: true, options: { min: 0 } },
                { name: 'metodo_pago', type: 'select', required: true, options: { values: ['efectivo', 'tarjeta', 'transferencia'], maxSelect: 1 } },
                { name: 'referencia', type: 'text', required: false, options: { max: 100 } },
                { name: 'comprobante', type: 'file', required: false, options: { maxSelect: 1, maxSize: 5242880 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        };
        try { await pb.collections.create(pagos); console.log('✅ Pagos created'); } catch (e) { console.log('⚠️ Pagos:', e.message); }

        // Creditos
        const creditos = {
            name: 'creditos',
            type: 'base',
            schema: [
                { name: 'cliente', type: 'relation', required: true, options: { collectionId: clientes.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'venta', type: 'relation', required: false, options: { collectionId: ventasCol.id, cascadeDelete: false, maxSelect: 1 } },
                { name: 'tipo', type: 'select', required: true, options: { values: ['cargo', 'abono'], maxSelect: 1 } },
                { name: 'monto', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_anterior', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_nuevo', type: 'number', required: true, options: { min: 0 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        };
        try { await pb.collections.create(creditos); console.log('✅ Creditos created'); } catch (e) { console.log('⚠️ Creditos:', e.message); }

        // Notificaciones
        const notificaciones = {
            name: 'notificaciones',
            type: 'base',
            schema: [
                { name: 'tipo', type: 'select', required: true, options: { values: ['restock', 'pago_vencido', 'limite_credito'], maxSelect: 1 } },
                { name: 'prioridad', type: 'select', required: true, options: { values: ['baja', 'media', 'alta'], maxSelect: 1 } },
                { name: 'titulo', type: 'text', required: true, options: { max: 200 } },
                { name: 'mensaje', type: 'text', required: true, options: { max: 500 } },
                { name: 'leida', type: 'bool', required: true, options: {} },
                { name: 'entidad_id', type: 'text', required: false, options: {} },
                { name: 'entidad_tipo', type: 'select', required: false, options: { values: ['producto', 'cliente', 'venta'], maxSelect: 1 } }
            ]
        };
        try { await pb.collections.create(notificaciones); console.log('✅ Notificaciones created'); } catch (e) { console.log('⚠️ Notificaciones:', e.message); }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
