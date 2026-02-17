import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('------------------------------------------------');
        console.log('Attempting fetch WITHOUT sort...');
        try {
            const cats = await pb.collection('categorias').getFullList();
            console.log(`✅ Success (No sort). Count: ${cats.length}`);
            if (cats.length > 0) {
                console.log('Sample record keys:', Object.keys(cats[0]));
            }
        } catch (e) {
            console.error('❌ Failed fetching (No sort):', e.message);
        }

        console.log('------------------------------------------------');
        console.log('Attempting fetch WITH sort: "nombre"...');
        try {
            const cats = await pb.collection('categorias').getFullList({ sort: 'nombre' });
            console.log(`✅ Success (Sort: nombre). Count: ${cats.length}`);
        } catch (e) {
            console.error('❌ Failed fetching (Sort: nombre):', e.message);
            // This usually means "nombre" isn't a valid field for THIS collection
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
