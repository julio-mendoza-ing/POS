import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    console.log('🚀 Starting Database Initialization...');

    // 1. Authenticate
    try {
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        console.log('✅ Admin authenticated.');
    } catch (e) {
        try {
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
            console.log('✅ Superuser authenticated.');
        } catch (authError) {
            console.error('❌ Auth failed.');
            process.exit(1);
        }
    }

    // 2. Define Schema
    const definitions = [
        {
            name: 'categorias',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: {} },
                { name: 'color', type: 'text', required: false, options: {} },
                { name: 'icono', type: 'text', required: false, options: {} }
            ]
        },
        {
            name: 'productos',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'codigo_qr', type: 'text', required: true, options: { pattern: '^[A-Z0-9-]+$' } },
                { name: 'codigo_barras', type: 'text', required: false, options: {} }, // Added
                { name: 'precio_compra', type: 'number', required: true, options: { min: 0 } },
                { name: 'precio_venta', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock_minimo', type: 'number', required: true, options: { min: 0 } },
                { name: 'activo', type: 'bool', required: true, options: {} },
                { name: 'imagen', type: 'file', required: false, options: { maxSelect: 1, maxSize: 5242880 } }
                // Relation added later
            ]
        },
        {
            name: 'clientes',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'telefono', type: 'text', required: false, options: { pattern: '^[0-9]{10}$' } },
                { name: 'email', type: 'email', required: false, options: {} },
                { name: 'direccion', type: 'text', required: false, options: {} },
                { name: 'limite_credito', type: 'number', required: true, options: { min: 0 } },
                { name: 'credito_disponible', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_pendiente', type: 'number', required: true, options: { min: 0 } },
                { name: 'activo', type: 'bool', required: true, options: {} },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        },
        {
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
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        },
        // Simple helpers
        { name: 'ventas_items', type: 'base', schema: [{ name: 'cantidad', type: 'number' }, { name: 'precio_unitario', type: 'number' }, { name: 'subtotal', type: 'number' }] },
        { name: 'pagos', type: 'base', schema: [{ name: 'monto', type: 'number' }, { name: 'fecha', type: 'date' }, { name: 'metodo_pago', type: 'select', options: { values: ['efectivo', 'tarjeta', 'transferencia'] } }] },
        { name: 'creditos', type: 'base', schema: [{ name: 'monto', type: 'number' }, { name: 'tipo', type: 'select', options: { values: ['cargo', 'abono'] } }] },
        { name: 'notificaciones', type: 'base', schema: [{ name: 'mensaje', type: 'text' }, { name: 'leida', type: 'bool' }] }
    ];

    // 3. Create Basic Collections
    for (const col of definitions) {
        try {
            await pb.collections.create({
                name: col.name,
                type: col.type,
                schema: col.schema,
                listRule: '@request.auth.id != ""',
                viewRule: '@request.auth.id != ""',
                createRule: '@request.auth.id != ""',
                updateRule: '@request.auth.id != ""',
                deleteRule: '@request.auth.id != ""',
            });
            console.log(`✅ Created collection: ${col.name}`);
        } catch (e) {
            console.log(`ℹ️ Check ${col.name}: ${e.message}`);
            // Force schema update if exists
            try {
                const existing = await pb.collections.getOne(col.name);
                await pb.collections.update(existing.id, {
                    schema: col.schema,
                    listRule: '@request.auth.id != ""',
                    viewRule: '@request.auth.id != ""',
                    createRule: '@request.auth.id != ""',
                    updateRule: '@request.auth.id != ""',
                    deleteRule: '@request.auth.id != ""',
                });
                console.log(`   🔄 Updated schema for: ${col.name}`);
            } catch (upError) {
                console.log(`   ❌ Update failed: ${upError.message}`);
            }
        }
    }

    // 4. Relations
    console.log('🔗 Wiring relations...');

    try {
        const categoriasCol = await pb.collections.getOne('categorias');
        const productosCol = await pb.collections.getOne('productos');
        const clientesCol = await pb.collections.getOne('clientes');
        const usersCol = await pb.collections.getOne('users');
        const ventasCol = await pb.collections.getOne('ventas');

        // Ensure schema is array
        const prodSchema = Array.isArray(productosCol.schema) ? productosCol.schema : [];
        if (!prodSchema.find(f => f.name === 'categoria')) {
            prodSchema.push({
                name: 'categoria',
                type: 'relation',
                options: { collectionId: categoriasCol.id, cascadeDelete: false, maxSelect: 1 }
            });
            await pb.collections.update(productosCol.id, { schema: prodSchema });
            console.log('✅ Linked Productos -> Categorias');
        }

        const ventasSchema = Array.isArray(ventasCol.schema) ? ventasCol.schema : [];
        let vChanged = false;
        if (!ventasSchema.find(f => f.name === 'cliente')) {
            ventasSchema.push({
                name: 'cliente',
                type: 'relation',
                options: { collectionId: clientesCol.id, cascadeDelete: false, maxSelect: 1 }
            });
            vChanged = true;
        }
        if (!ventasSchema.find(f => f.name === 'vendedor')) {
            ventasSchema.push({
                name: 'vendedor',
                type: 'relation',
                options: { collectionId: usersCol.id, cascadeDelete: false, maxSelect: 1 }
            });
            vChanged = true;
        }

        if (vChanged) {
            await pb.collections.update(ventasCol.id, { schema: ventasSchema });
            console.log('✅ Linked Ventas -> Clientes/Vendedor');
        }

    } catch (e) {
        console.error('❌ Relation wiring failed:', e.message);
    }
}

main();
