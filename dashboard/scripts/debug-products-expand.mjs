import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('------------------------------------------------');
        console.log('Fetching products WITHOUT expand...');
        try {
            const prods = await pb.collection('productos').getFullList({ sort: '-created' });
            console.log(`✅ Success (No expand). Count: ${prods.length}`);
            if (prods.length > 0) {
                console.log('First product categoria:', prods[0].categoria);
            }
        } catch (e) {
            console.error('❌ Failed fetching (No expand):', e.message);
        }

        console.log('------------------------------------------------');
        console.log('Fetching products WITH expand: "categoria"...');
        try {
            const prods = await pb.collection('productos').getFullList({
                sort: '-created',
                expand: 'categoria'
            });
            console.log(`✅ Success (Expand: categoria). Count: ${prods.length}`);
            if (prods.length > 0) {
                console.log('First product expanded:', prods[0].expand);
            }
        } catch (e) {
            console.error('❌ Failed fetching (Expand: categoria):', e.message);
            if (e.originalError) console.log(e.originalError);
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
