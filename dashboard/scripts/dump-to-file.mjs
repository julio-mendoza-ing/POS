import PocketBase from 'pocketbase';
import fs from 'fs/promises';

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

        const col = await pb.collections.getOne('categorias');
        await fs.writeFile('collection_dump.json', JSON.stringify(col, null, 2));
        console.log('✅ Dumped to collection_dump.json');

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
