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

        console.log('Fixing CLIENTES...');
        const col = await pb.collections.getOne('clientes');

        await pb.collections.update(col.id, {
            fields: [
                ...col.fields.filter(f => f.system),
                { name: 'nombre', type: 'text', required: true, presentable: true },
                { name: 'telefono', type: 'text', required: false },
                { name: 'email', type: 'email', required: false },
                { name: 'direccion', type: 'text', required: false },
                { name: 'limite_credito', type: 'number', required: false }, // changed to false to be safe
                { name: 'credito_disponible', type: 'number', required: false },
                { name: 'saldo_pendiente', type: 'number', required: false },
                { name: 'activo', type: 'bool', required: false },
                { name: 'notas', type: 'text', required: false }
            ]
        });
        console.log('✅ Clientes updated.');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
