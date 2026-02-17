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

        console.log('🔄 Fetching collection rules...');
        const collections = ['categorias', 'productos', 'clientes', 'ventas'];

        for (const name of collections) {
            try {
                const col = await pb.collections.getOne(name);
                console.log(`\n📦 Collection: ${col.name}`);
                console.log(`   - List: ${col.listRule}`);
                console.log(`   - View: ${col.viewRule}`);
                console.log(`   - Create: ${col.createRule}`);
                console.log(`   - Update: ${col.updateRule}`);
                console.log(`   - Delete: ${col.deleteRule}`);
            } catch (e) {
                console.log(`❌ Error fetching ${name}: ${e.message}`);
            }
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
