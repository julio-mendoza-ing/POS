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

        console.log('🔄 Fetching categorias schema...');
        const collection = await pb.collections.getOne('categorias');
        console.log(JSON.stringify(collection.schema, null, 2));

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
