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

        console.log('🔄 Fixing schemas using "fields"...');

        // 1. Categorias
        const cat = await pb.collections.getOne('categorias');
        const catFields = [
            ...cat.fields.filter(f => f.system), // Keep system ID
            { name: 'nombre', type: 'text', required: true, presentable: true },
            { name: 'color', type: 'text', required: false },
            { name: 'icono', type: 'text', required: false }
        ];

        await pb.collections.update(cat.id, { fields: catFields });
        console.log('✅ Categorias updated.');

        // 2. Productos
        const prod = await pb.collections.getOne('productos');

        // Need to recreate fields array carefully
        const prodFields = [
            ...prod.fields.filter(f => f.system),
            { name: 'nombre', type: 'text', required: true, presentable: true },
            { name: 'descripcion', type: 'text', required: false },
            { name: 'codigo_qr', type: 'text', required: true },
            { name: 'codigo_barras', type: 'text', required: false },
            { name: 'sku', type: 'text', required: false },
            { name: 'precio_compra', type: 'number', required: true },
            { name: 'precio_venta', type: 'number', required: true },
            { name: 'stock', type: 'number', required: true },
            { name: 'stock_minimo', type: 'number', required: true },
            { name: 'activo', type: 'bool', required: true },
            {
                name: 'categoria', type: 'relation', required: false, options: {
                    collectionId: cat.id,
                    cascadeDelete: false,
                    maxSelect: 1
                }
            },
            { name: 'imagen', type: 'file', required: false }
        ];

        await pb.collections.update(prod.id, { fields: prodFields });
        console.log('✅ Productos updated.');

        // 3. Clientes
        const cli = await pb.collections.getOne('clientes');
        const cliFields = [
            ...cli.fields.filter(f => f.system),
            { name: 'nombre', type: 'text', required: true, presentable: true },
            { name: 'telefono', type: 'text', required: false },
            { name: 'email', type: 'email', required: false },
            { name: 'direccion', type: 'text', required: false },
            { name: 'limite_credito', type: 'number', required: true },
            { name: 'credito_disponible', type: 'number', required: true },
            { name: 'saldo_pendiente', type: 'number', required: true },
            { name: 'activo', type: 'bool', required: true },
            { name: 'notas', type: 'text', required: false }
        ];
        await pb.collections.update(cli.id, { fields: cliFields });
        console.log('✅ Clientes updated.');

        // 4. Ventas
        const ventas = await pb.collections.getOne('ventas');
        const users = await pb.collections.getOne('users'); // users usually has id pbc_...

        const ventasFields = [
            ...ventas.fields.filter(f => f.system),
            { name: 'folio', type: 'text', required: true },
            { name: 'fecha', type: 'date', required: true },
            { name: 'subtotal', type: 'number', required: true },
            { name: 'impuestos', type: 'number', required: true },
            { name: 'descuento', type: 'number', required: true },
            { name: 'total', type: 'number', required: true },
            { name: 'total_pagado', type: 'number', required: true },
            { name: 'saldo_pendiente', type: 'number', required: true },
            { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'] } },
            {
                name: 'vendedor', type: 'relation', required: true, options: {
                    collectionId: users.id,
                    cascadeDelete: false,
                    maxSelect: 1
                }
            },
            {
                name: 'cliente', type: 'relation', required: false, options: {
                    collectionId: cli.id,
                    cascadeDelete: false,
                    maxSelect: 1
                }
            },
            { name: 'notas', type: 'text', required: false }
        ];
        await pb.collections.update(ventas.id, { fields: ventasFields });
        console.log('✅ Ventas updated.');


    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
