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
            console.log('✅ Superuser authenticated (fallback).');
        } catch (authError) {
            console.error('❌ Authentication failed. Make sure PocketBase is running and admin exists.');
            process.exit(1);
        }
    }

    // 2. Define Schema
    const collections = [
        {
            name: 'categorias',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, unique: true },
                { name: 'color', type: 'text', required: false },
                { name: 'icono', type: 'text', required: false }
            ]
        },
        {
            name: 'productos',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true },
                { name: 'descripcion', type: 'text', required: false },
                { name: 'codigo_qr', type: 'text', required: false, unique: true },
                { name: 'codigo_barras', type: 'text', required: false },
                { name: 'sku', type: 'text', required: false },
                { name: 'precio_compra', type: 'number', required: false },
                { name: 'precio_venta', type: 'number', required: true },
                { name: 'stock', type: 'number', required: true },
                { name: 'stock_minimo', type: 'number', required: false },
                { name: 'activo', type: 'bool', required: false },
                // Relation is dynamic, we add it later or rely on ID resolution if order allows
                // But simplified here: string relations are NOT ideal for initial creation if dependent on IDs
                // We'll create collections first, then update schema with relations safely.
            ]
        },
        {
            name: 'clientes',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true },
                { name: 'telefono', type: 'text', required: false },
                { name: 'email', type: 'email', required: false },
                { name: 'direccion', type: 'text', required: false },
                { name: 'limite_credito', type: 'number', required: false },
                { name: 'credito_disponible', type: 'number', required: false },
                { name: 'saldo_pendiente', type: 'number', required: false },
                { name: 'activo', type: 'bool', required: false },
                { name: 'notas', type: 'text', required: false }
            ]
        },
        {
            name: 'ventas',
            type: 'base',
            schema: [
                { name: 'folio', type: 'text', required: true },
                { name: 'fecha', type: 'date', required: true },
                { name: 'total', type: 'number', required: true },
                { name: 'saldo_pendiente', type: 'number', required: false },
                { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'] } }
            ]
        },
        // Helpers
        { name: 'ventas_items', type: 'base', schema: [{ name: 'cantidad', type: 'number' }] },
        { name: 'pagos', type: 'base', schema: [{ name: 'monto', type: 'number' }] },
        { name: 'creditos', type: 'base', schema: [{ name: 'monto', type: 'number' }] },
    ];

    // 3. Create Basic Collections (Empty or Simple)
    for (const col of collections) {
        try {
            await pb.collections.create({
                name: col.name,
                type: col.type,
                schema: col.schema, // Try to create with schema directly
                listRule: '@request.auth.id != ""',
                viewRule: '@request.auth.id != ""',
                createRule: '@request.auth.id != ""',
                updateRule: '@request.auth.id != ""',
                deleteRule: '@request.auth.id != ""',
            });
            console.log(`✅ Created collection: ${col.name}`);
        } catch (e) {
            console.log(`ℹ️ Collection ${col.name} might exist (or error): ${e.message}`);
            // If exists, try to update schema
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
                console.log(`🔄 Updated existing collection: ${col.name}`);
            } catch (upError) {
                console.log(`   Detailed update error: ${upError.message}`);
                // If 404, it really didn't exist and failed create. Weird.
            }
        }
    }

    // 4. Add Relations (Now that all collections definitely exist)
    console.log('🔗 Wiring up relations...');

    try {
        const categoriasCol = await pb.collections.getOne('categorias');
        const productosCol = await pb.collections.getOne('productos');
        const clientesCol = await pb.collections.getOne('clientes');
        const usersCol = await pb.collections.getOne('users'); // Users usually exists
        const ventasCol = await pb.collections.getOne('ventas');

        // Productos -> Categorias
        await pb.collections.update(productosCol.id, {
            schema: [
                ...productosCol.schema, // Keep existing fields
                {
                    name: 'categoria',
                    type: 'relation',
                    options: {
                        collectionId: categoriasCol.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        displayFields: []
                    }
                }
            ]
        });
        console.log('✅ Linked Productos -> Categorias');

        // Ventas -> Clientes, Vendedor
        await pb.collections.update(ventasCol.id, {
            schema: [
                ...ventasCol.schema,
                {
                    name: 'cliente',
                    type: 'relation',
                    options: { collectionId: clientesCol.id, cascadeDelete: false, maxSelect: 1 }
                },
                {
                    name: 'vendedor',
                    type: 'relation',
                    options: { collectionId: usersCol.id, cascadeDelete: false, maxSelect: 1 }
                }
            ]
        });
        console.log('✅ Linked Ventas -> Clientes/Vendedor');

    } catch (e) {
        console.error('❌ Relation wiring failed:', e.originalError || e.message);
    }
}

main();
