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

        console.log('Checking CATEGORIAS data...');
        const records = await pb.collection('categorias').getFullList();

        console.log(`Found ${records.length} records.`);
        records.forEach(r => {
            console.log(`- ID: ${r.id} | Nombre: "${r.nombre}" | Color: ${r.color}`);
        });

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
