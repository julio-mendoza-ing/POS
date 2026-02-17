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

        console.log('🔄 Fetching productos collection...');
        const collection = await pb.collections.getOne('productos');

        // Check if codigo_barras exists
        const hasBarcode = collection.schema.some(f => f.name === 'codigo_barras');

        if (!hasBarcode) {
            console.log('✨ Adding codigo_barras field...');
            const newSchema = [
                ...collection.schema,
                {
                    name: 'codigo_barras',
                    type: 'text',
                    required: false,
                    options: { max: 50 }
                },
                {
                    name: 'descripcion',
                    type: 'text',
                    required: false,
                    options: {}
                }
            ];

            await pb.collections.update('productos', { schema: newSchema });
            console.log('✅ Schema updated successfully with codigo_barras and descripcion');
        } else {
            console.log('ℹ️ codigo_barras already exists');
        }

    } catch (e) {
        console.error('❌ Error updating schema:', e.message);
    }
}

main();
