import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
    console.log('--- Iniciando Script Simplificado ---');

    // 1. Auth
    try {
        console.log('1. Autenticando...');
        if (pb.admins) {
            await pb.admins.authWithPassword('admin@pos.local', 'admin123456');
            console.log('✅ Auth Admin OK');
        } else {
            console.log('ℹ️ Intentando _superusers...');
            await pb.collection('_superusers').authWithPassword('admin@pos.local', 'admin123456');
            console.log('✅ Auth Superuser OK');
        }
    } catch (e) {
        console.error('❌ Error Auth:', e.message);
        console.error(e.data);
        return;
    }

    // 2. Users Update
    try {
        console.log('2. Actualizando users...');
        const users = await pb.collections.getOne('users');
        // Simple update
        await pb.collections.update('users', {
            schema: [
                ...users.schema,
                { name: 'nombre_completo', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'role', type: 'select', required: true, options: { values: ['admin', 'vendedor'], maxSelect: 1 } },
                { name: 'comision_porcentaje', type: 'number', required: false, options: { min: 0, max: 100 } }
            ]
        });
        console.log('✅ Users update OK');
    } catch (e) {
        console.error('⚠️ Users update warning:', e.message);
    }

    // 3. Create Collections
    const simpleCollections = [
        { name: 'categorias', type: 'base', schema: [{ name: 'nombre', type: 'text', required: true }] },
        // ... more
    ];

    // Vamos a crear las colecciones una por una con el esquema completo definido en init-db.mjs
    // pero aquí lo haré dinámico importandolo o redefiniendolo.
    // Para no repetir código gigante, voy a intentar leer el archivo anterior o simplemente definirlo aquí.
    // Redefiniendo para asegurar que no hay errores ocultos.

    const collections = [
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
                { name: 'precio_compra', type: 'number', required: true, options: { min: 0 } },
                { name: 'precio_venta', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock_minimo', type: 'number', required: true, options: { min: 0 } },
                { name: 'activo', type: 'bool', required: true, options: {} },
                // Relations
                { name: 'categoria', type: 'relation', required: false, options: { collectionId: 'categorias', cascadeDelete: false, maxSelect: 1 } }
            ],
            indexes: ['CREATE UNIQUE INDEX idx_codigo_qr ON productos (codigo_qr)']
        },
        // ... Agregar solo las esenciales primero para probar
        {
            name: 'clientes',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true },
                { name: 'limite_credito', type: 'number', required: true },
                { name: 'credito_disponible', type: 'number', required: true },
                { name: 'saldo_pendiente', type: 'number', required: true },
                { name: 'activo', type: 'bool', required: true }
            ]
        },
        {
            name: 'ventas',
            type: 'base',
            schema: [
                { name: 'folio', type: 'text', required: true },
                { name: 'fecha', type: 'date', required: true },
                { name: 'total', type: 'number', required: true },
                { name: 'saldo_pendiente', type: 'number', required: true },
                // Relations
                { name: 'vendedor', type: 'relation', required: true, options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 } },
                { name: 'cliente', type: 'relation', required: false, options: { collectionId: 'clientes', cascadeDelete: false, maxSelect: 1 } }
            ]
        }
    ];

    for (const col of collections) {
        console.log(`Creating ${col.name}...`);
        try {
            // Resolver IDs
            for (const f of col.schema) {
                if (f.type === 'relation') {
                    try {
                        const rel = await pb.collections.getOne(f.options.collectionId);
                        f.options.collectionId = rel.id;
                    } catch (e) {
                        // Si es users, a veces falla si no se llama 'users' (pero se llama users)
                        // Ojo: 'users' es system collection, getOne('users') funciona.
                        console.error(`Error resolving relation ${f.options.collectionId}: ${e.message}`);
                    }
                }
            }
            await pb.collections.create(col);
            console.log(`✅ Default created ${col.name}`);
        } catch (e) {
            // 400 means likely exists
            console.log(`⚠️ ${col.name}: ${e.message}`);
        }
    }
}

main();
