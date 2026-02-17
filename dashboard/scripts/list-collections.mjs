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

        const collections = await pb.collections.getFullList();
        console.log('--- COLLECTIONS LIST ---');
        collections.forEach(c => {
            console.log(`Name: "${c.name}" | ID: ${c.id} | Type: ${c.type}`);
        });
        console.log('------------------------');

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
