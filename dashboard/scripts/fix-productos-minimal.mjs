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

        console.log('Fixing PRODUCTOS (Minimal)...');
        const col = await pb.collections.getOne('productos');

        const systemFields = col.fields.filter(f => f.system);
        console.log('System fields:', systemFields.map(f => f.name));

        await pb.collections.update(col.id, {
            fields: [
                ...systemFields,
                { name: 'nombre', type: 'text', required: true, presentable: true }
            ]
        });
        console.log('✅ Minimal update OK.');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
