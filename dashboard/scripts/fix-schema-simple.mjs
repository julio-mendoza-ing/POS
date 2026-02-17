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

        console.log('🔄 Fixing CATEGORIAS (Simple)...');
        const cat = await pb.collections.getOne('categorias');

        await pb.collections.update(cat.id, {
            fields: [
                ...cat.fields, // Keep system fields
                {
                    name: 'nombre',
                    type: 'text',
                    required: true,
                    presentable: true,
                    // "system": false, // Let PB handle defaults
                }
            ]
        });

        console.log('✅ Categorias updated with [nombre].');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
