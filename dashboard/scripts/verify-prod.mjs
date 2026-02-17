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
        const productos = collections.find(c => c.name === 'productos');

        if (productos) {
            console.log(`✅ FOUND PRODUCTOS: ${productos.id}`);
            const hasBarcode = productos.schema.find(f => f.name === 'codigo_barras');
            console.log(`Has barcode: ${!!hasBarcode}`);
            console.log(JSON.stringify(productos.schema));
        } else {
            console.log('❌ PRODUCTOS NOT FOUND');
            console.log('Available:', collections.map(c => c.name));
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
