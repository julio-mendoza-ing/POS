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

        console.log('Fixing PRODUCTOS (Incremental)...');
        const col = await pb.collections.getOne('productos');

        // Step 1: Basics
        console.log('Step 1: Basic fields...');
        const basicFields = [
            ...col.fields.filter(f => f.system),
            { name: 'nombre', type: 'text', required: true, presentable: true },
            { name: 'descripcion', type: 'text', required: false },
            { name: 'codigo_qr', type: 'text', required: true }, // Maybe remove unique constraint logic here?
            { name: 'codigo_barras', type: 'text', required: false },
            { name: 'sku', type: 'text', required: false },
            { name: 'precio_compra', type: 'number', required: false },
            { name: 'precio_venta', type: 'number', required: true },
            { name: 'stock', type: 'number', required: true },
            { name: 'stock_minimo', type: 'number', required: false },
            { name: 'activo', type: 'bool', required: false }
        ];

        await pb.collections.update(col.id, { fields: basicFields });
        console.log('✅ Step 1 OK.');

        // Step 2: Relation
        console.log('Step 2: Categoria Relation...');
        const cat = await pb.collections.getOne('categorias');
        const col2 = await pb.collections.getOne('productos'); // Refresh

        await pb.collections.update(col.id, {
            fields: [
                ...col2.fields,
                {
                    name: 'categoria', type: 'relation', required: false, options: {
                        collectionId: cat.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        displayFields: null
                    }
                }
            ]
        });
        console.log('✅ Step 2 OK (Relation).');

        // Step 3: File
        console.log('Step 3: Imagen File...');
        const col3 = await pb.collections.getOne('productos');

        await pb.collections.update(col.id, {
            fields: [
                ...col3.fields,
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
        console.log('✅ Step 3 OK (File).');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
