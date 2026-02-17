import PocketBase from 'pocketbase';

// Intentar con IP explícita
const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
    console.log('SDK Version:', import.meta.resolve('pocketbase'));
    // ^ Esto solo muestra la ruta, pero confirma que carga.

    console.log('1. Health Check...');
    try {
        const h = await pb.health.check();
        console.log('✅ Health OK:', h);
    } catch (e) {
        console.error('❌ Health Failed:', e.message);
    }

    console.log('\n2. Trying Admin Auth (Legacy)...');
    try {
        if (pb.admins) {
            await pb.admins.authWithPassword('admin@pos.local', 'admin123456');
            console.log('✅ Admin Auth OK');
            return;
        } else {
            console.log('ℹ️ pb.admins not present');
        }
    } catch (e) {
        console.log('❌ Admin Auth Failed:', e.status, e.message);
        // console.log(JSON.stringify(e, null, 2));
    }

    console.log('\n3. Trying Superuser Auth (New)...');
    try {
        await pb.collection('_superusers').authWithPassword('admin@pos.local', 'admin123456');
        console.log('✅ Superuser Auth OK');
    } catch (e) {
        console.log('❌ Superuser Auth Failed:', e.status, e.message);
        console.log('URL attempted:', e.url); // Si disponible
        console.log('Response data:', e.data);
    }
}

main();
