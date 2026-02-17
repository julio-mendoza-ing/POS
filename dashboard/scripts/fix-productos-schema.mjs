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

        console.log('🔄 Fetching categorias ID...');
        const categoriasCol = await pb.collections.getOne('categorias');
        console.log(`✅ Categorias ID: ${categoriasCol.id}`);

        console.log('🔄 Updating productos schema...');
        const productosCol = await pb.collections.getOne('productos');

        await pb.collections.update(productosCol.id, {
            schema: [
                { name: 'nombre', type: 'text', required: true },
                { name: 'descripcion', type: 'text', required: false },
                { name: 'codigo_qr', type: 'text', required: false },
                { name: 'codigo_barras', type: 'text', required: false },
                { name: 'sku', type: 'text', required: false },
                { name: 'precio_compra', type: 'number', required: false },
                { name: 'precio_venta', type: 'number', required: true },
                { name: 'stock', type: 'number', required: true },
                { name: 'stock_minimo', type: 'number', required: false },
                { name: 'activo', type: 'bool', required: false },
                {
                    name: 'categoria', type: 'relation', required: false, options: {
                        collectionId: categoriasCol.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        displayFields: [] // Use empty array to avoid potential issues
                    }
                }
            ]
        });

        console.log('✅ PRODUCTOS schema updated successfully!');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
