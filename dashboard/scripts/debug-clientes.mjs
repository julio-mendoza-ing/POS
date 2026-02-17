import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('Checking CLIENTES schema...');
        const col = await pb.collections.getOne('clientes');
        console.log('Fields:', col.fields.map(f => f.name).join(', '));

        console.log('Testing sort: "nombre"...');
        try {
            const list = await pb.collection('clientes').getList(1, 1, { sort: 'nombre' });
            console.log(`✅ Sort "nombre" OK. Found ${list.totalItems} items.`);
        } catch (e) {
            console.error('❌ Sort "nombre" Failed:', e.message);
        }

        console.log('Testing sort: "-created"...');
        try {
            const list = await pb.collection('clientes').getList(1, 1, { sort: '-created' });
            console.log(`✅ Sort "-created" OK.`);
        } catch (e) {
            console.error('❌ Sort "-created" Failed:', e.message);
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
