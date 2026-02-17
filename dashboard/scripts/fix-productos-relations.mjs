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

        console.log('Fixing PRODUCTOS (Relations)...');
        const col = await pb.collections.getOne('productos');
        const cat = await pb.collections.getOne('categorias');

        // Step 1: Add Categoria
        console.log('Adding Categoria...');
        try {
            const fields = [...col.fields];
            if (!fields.find(f => f.name === 'categoria')) {
                fields.push({
                    name: 'categoria',
                    type: 'relation',
                    required: false,
                    options: {
                        collectionId: cat.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        minSelect: null,
                        displayFields: null
                    }
                });
                await pb.collections.update(col.id, { fields: fields });
                console.log('✅ Categoria added.');
            } else {
                console.log('ℹ️ Categoria already exists.');
            }
        } catch (e) {
            console.error('❌ Failed adding Categoria:', e.message);
            if (e.data) console.log(JSON.stringify(e.data, null, 2));
            // Don't return, try imagen
        }

        // Step 2: Add Imagen
        console.log('Adding Imagen...');
        try {
            // Re-fetch to get latest fields
            const col2 = await pb.collections.getOne('productos');
            const fields2 = [...col2.fields];

            if (!fields2.find(f => f.name === 'imagen')) {
                fields2.push({
                    name: 'imagen',
                    type: 'file',
                    required: false,
                    options: {
                        maxSelect: 1,
                        maxSize: 5242880,
                        mimeTypes: [],
                        thumbs: [],
                        protected: false
                    }
                });
                await pb.collections.update(col.id, { fields: fields2 });
                console.log('✅ Imagen added.');
            } else {
                console.log('ℹ️ Imagen already exists.');
            }

        } catch (e) {
            console.error('❌ Failed adding Imagen:', e.message);
            if (e.data) console.log(JSON.stringify(e.data, null, 2));
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
