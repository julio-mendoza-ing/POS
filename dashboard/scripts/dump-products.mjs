import PocketBase from 'pocketbase';
import fs from 'fs/promises';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        const col = await pb.collections.getOne('productos');
        await fs.writeFile('productos_dump.json', JSON.stringify(col, null, 2));
        console.log('✅ Dumped to productos_dump.json');
    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
