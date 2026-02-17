import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('Fetching raw products to check definition...');
        // We fetch without expand to just see the raw ID stored
        const prods = await pb.collection('productos').getFullList();

        console.log(`Found ${prods.length} products.`);
        prods.forEach(p => {
            console.log(`id: ${p.id} | nombre: ${p.nombre} | categoria (raw): "${p.categoria}"`);
        });

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
