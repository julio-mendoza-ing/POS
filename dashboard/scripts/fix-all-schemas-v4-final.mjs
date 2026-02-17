import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        try {
            await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        } catch (e) {
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        }

        console.log('🔥 FINAL FIX (v4 - Flattened)...');

        // Reuse IDs
        const cat = await pb.collections.getOne('categorias');
        const cli = await pb.collections.getOne('clientes');
        const users = await pb.collections.getOne('users'); // users might be named users

        // 1. PRODUCTOS
        {
            console.log('Updating PRODUCTOS...');
            const col = await pb.collections.getOne('productos');
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'nombre', type: 'text', required: true, presentable: true, min: 2, max: 200 },
                    { name: 'descripcion', type: 'text', required: false },
                    { name: 'codigo_qr', type: 'text', required: false }, // Relaxed
                    { name: 'codigo_barras', type: 'text', required: false },
                    { name: 'sku', type: 'text', required: false },
                    { name: 'precio_compra', type: 'number', required: false, min: 0 },
                    { name: 'precio_venta', type: 'number', required: true, min: 0 },
                    { name: 'stock', type: 'number', required: true, min: 0 },
                    { name: 'stock_minimo', type: 'number', required: false, min: 0 },
                    { name: 'activo', type: 'bool', required: false },
                    // Flattened Relation
                    {
                        name: 'categoria',
                        type: 'relation',
                        required: false,
                        collectionId: cat.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    },
                    // Flattened File
                    {
                        name: 'imagen',
                        type: 'file',
                        required: false,
                        maxSelect: 1,
                        maxSize: 5242880,
                        mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
                        thumbs: [],
                        protected: false
                    }
                ]
            });
            console.log('✅ PRODUCTOS updated.');
        }

        // 2. VENTAS
        {
            console.log('Updating VENTAS...');
            const col = await pb.collections.getOne('ventas');
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'folio', type: 'text', required: true, presentable: true, pattern: '^V-[0-9]{6}$' },
                    { name: 'fecha', type: 'date', required: true },
                    { name: 'subtotal', type: 'number', required: true, min: 0 },
                    { name: 'impuestos', type: 'number', required: true, min: 0 },
                    { name: 'descuento', type: 'number', required: true, min: 0 },
                    { name: 'total', type: 'number', required: true, min: 0 },
                    { name: 'total_pagado', type: 'number', required: true, min: 0 },
                    { name: 'saldo_pendiente', type: 'number', required: true, min: 0 },
                    { name: 'estado', type: 'select', required: true, maxSelect: 1, values: ['completada', 'pendiente_pago', 'cancelada'] },
                    {
                        name: 'vendedor',
                        type: 'relation',
                        required: true,
                        collectionId: users.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    },
                    {
                        name: 'cliente',
                        type: 'relation',
                        required: false,
                        collectionId: cli.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    },
                    { name: 'notas', type: 'text', required: false }
                ]
            });
            console.log('✅ VENTAS updated.');
        }

        // 3. Update Clientes too just in case options were missed
        {
            console.log('Updating CLIENTES...');
            const col = await pb.collections.getOne('clientes');
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'nombre', type: 'text', required: true, presentable: true, min: 2, max: 200 },
                    { name: 'telefono', type: 'text', required: false, pattern: '^[0-9]{10}$' },
                    { name: 'email', type: 'email', required: false }, // email has specific type, usually no pattern needed
                    { name: 'direccion', type: 'text', required: false },
                    { name: 'limite_credito', type: 'number', required: false, min: 0 },
                    { name: 'credito_disponible', type: 'number', required: false, min: 0 },
                    { name: 'saldo_pendiente', type: 'number', required: false, min: 0 },
                    { name: 'activo', type: 'bool', required: false },
                    { name: 'notas', type: 'text', required: false }
                ]
            });
            console.log('✅ CLIENTES updated.');
        }


    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
