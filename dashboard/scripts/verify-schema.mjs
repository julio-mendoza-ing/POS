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

        console.log('🔄 Fetching ALL collections...');
        const collections = await pb.collections.getFullList();

        console.log(`Found ${collections.length} collections.`);

        collections.forEach(c => {
            console.log(`[${c.name}] ID: ${c.id}`);
            if (c.name === 'productos') {
                console.log('   Schema:', JSON.stringify(c.schema, null, 2));
            }
        });

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
