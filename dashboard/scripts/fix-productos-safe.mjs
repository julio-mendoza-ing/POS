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

        console.log('Fixing PRODUCTOS (Safe)...');
        const col = await pb.collections.getOne('productos');
        const cat = await pb.collections.getOne('categorias');

        // Start with current fields (id + nombre)
        let currentFields = [...col.fields];

        // Batch 1: Strings (Relaxed requirements)
        currentFields.push(
            { name: 'descripcion', type: 'text', required: false },
            { name: 'codigo_qr', type: 'text', required: false }, // Relaxed
            { name: 'codigo_barras', type: 'text', required: false },
            { name: 'sku', type: 'text', required: false }
        );

        // Batch 2: Numbers/Bool (Relaxed)
        currentFields.push(
            { name: 'precio_compra', type: 'number', required: false },
            { name: 'precio_venta', type: 'number', required: false }, // Relaxed
            { name: 'stock', type: 'number', required: false }, // Relaxed
            { name: 'stock_minimo', type: 'number', required: false },
            { name: 'activo', type: 'bool', required: false }
        );

        // Batch 3: Relation
        currentFields.push(
            {
                name: 'categoria', type: 'relation', required: false, options: {
                    collectionId: cat.id,
                    cascadeDelete: false,
                    maxSelect: 1,
                    displayFields: null
                }
            }
        );

        // Batch 4: File
        currentFields.push(
            {
                name: 'imagen', type: 'file', required: false, options: {
                    maxSelect: 1,
                    maxSize: 5242880,
                    mimeTypes: [],
                    thumbs: [],
                    protected: false
                }
            }
        );

        await pb.collections.update(col.id, { fields: currentFields });
        console.log('✅ PRODUCTOS completely updated (Safe Mode).');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
