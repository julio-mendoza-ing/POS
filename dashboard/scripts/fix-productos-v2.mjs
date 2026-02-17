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

        console.log('Fixing PRODUCTOS...');
        const col = await pb.collections.getOne('productos');
        const cat = await pb.collections.getOne('categorias');

        console.log(`Cat ID: ${cat.id}`);

        await pb.collections.update(col.id, {
            fields: [
                ...col.fields.filter(f => f.system),
                { name: 'nombre', type: 'text', required: true, presentable: true },
                { name: 'descripcion', type: 'text', required: false },
                { name: 'codigo_qr', type: 'text', required: true },
                { name: 'codigo_barras', type: 'text', required: false },
                { name: 'sku', type: 'text', required: false },
                { name: 'precio_compra', type: 'number', required: false },
                { name: 'precio_venta', type: 'number', required: true },
                { name: 'stock', type: 'number', required: true },
                { name: 'stock_minimo', type: 'number', required: false },
                { name: 'activo', type: 'bool', required: false },
                {
                    name: 'categoria', type: 'relation', required: false, options: {
                        collectionId: cat.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        displayFields: null
                    }
                },
                {
                    name: 'imagen', type: 'file', required: false, options: {
                        maxSelect: 1,
                        maxSize: 5242880,
                        mimeTypes: [],
                        thumbs: [],
                        protected: false
                    }
                }
            ]
        });
        console.log('✅ Productos updated.');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
