import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        try {
            await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        } catch (e) {
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        }

        console.log('🔄 Updating schemas...');

        // 1. Categorias
        await updateSchema('categorias', [
            { name: 'nombre', type: 'text', required: true },
            { name: 'color', type: 'text', required: false },
            { name: 'icono', type: 'text', required: false }
        ]);

        // 2. Productos (Important: relation to categorias)
        const categoriasId = await getCollectionId('categorias');
        await updateSchema('productos', [
            { name: 'nombre', type: 'text', required: true },
            { name: 'descripcion', type: 'text', required: false },
            { name: 'codigo_qr', type: 'text', required: false },
            { name: 'codigo_barras', type: 'text', required: false },
            { name: 'sku', type: 'text', required: false },
            { name: 'precio_compra', type: 'number', required: false },
            { name: 'precio_venta', type: 'number', required: true },
            { name: 'stock', type: 'number', required: true },
            { name: 'stock_minimo', type: 'number', required: false },
            { name: 'imagen', type: 'file', required: false }, // Simple file, no options for now to avoid errors
            { name: 'activo', type: 'bool', required: false },
            {
                name: 'categoria', type: 'relation', required: false, options: {
                    collectionId: categoriasId,
                    cascadeDelete: false,
                    maxSelect: 1,
                    displayFields: []
                }
            }
        ]);

        // 3. Clientes
        await updateSchema('clientes', [
            { name: 'nombre', type: 'text', required: true },
            { name: 'telefono', type: 'text', required: false },
            { name: 'email', type: 'email', required: false },
            { name: 'direccion', type: 'text', required: false },
            { name: 'limite_credito', type: 'number', required: false },
            { name: 'credito_disponible', type: 'number', required: false },
            { name: 'saldo_pendiente', type: 'number', required: false },
            { name: 'activo', type: 'bool', required: false },
            { name: 'notas', type: 'text', required: false }
        ]);

        // 4. Ventas
        const clientesId = await getCollectionId('clientes');
        const usersId = await getCollectionId('users');

        await updateSchema('ventas', [
            { name: 'folio', type: 'text', required: true },
            { name: 'fecha', type: 'date', required: true },
            { name: 'subtotal', type: 'number', required: true },
            { name: 'impuestos', type: 'number', required: false },
            { name: 'descuento', type: 'number', required: false },
            { name: 'total', type: 'number', required: true },
            { name: 'total_pagado', type: 'number', required: false },
            { name: 'saldo_pendiente', type: 'number', required: false },
            {
                name: 'estado', type: 'select', required: true, options: {
                    maxSelect: 1,
                    values: ['completada', 'pendiente_pago', 'cancelada']
                }
            },
            {
                name: 'vendedor', type: 'relation', required: true, options: {
                    collectionId: usersId,
                    cascadeDelete: false,
                    maxSelect: 1
                }
            },
            {
                name: 'cliente', type: 'relation', required: false, options: {
                    collectionId: clientesId,
                    cascadeDelete: false,
                    maxSelect: 1
                }
            },
            { name: 'notas', type: 'text', required: false }
        ]);


    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

async function getCollectionId(name) {
    const col = await pb.collections.getOne(name);
    return col.id;
}

async function updateSchema(collectionName, schemaFields) {
    try {
        const col = await pb.collections.getOne(collectionName);
        console.log(`Updating ${collectionName}...`);

        // Merge with existing schema if needed, but here we want to enforce these fields
        // We'll trust that schemaFields is the desired state.

        await pb.collections.update(col.id, { schema: schemaFields });
        console.log(`✅ ${collectionName} updated.`);
    } catch (e) {
        console.error(`❌ Error updating ${collectionName}:`, e.message);
    }
}

main();
