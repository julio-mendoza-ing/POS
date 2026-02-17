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

        console.log('🔄 Updating collection rules...');

        const collections = ['productos', 'categorias', 'clientes', 'ventas', 'ventas_items', 'pagos', 'creditos', 'notificaciones'];
        const rule = '@request.auth.id != ""'; // Allow any authenticated user

        for (const name of collections) {
            try {
                // Get collection ID first to be safe
                const col = await pb.collections.getOne(name);

                await pb.collections.update(col.id, {
                    listRule: rule,
                    viewRule: rule,
                    createRule: rule,
                    updateRule: rule,
                    deleteRule: rule,
                });
                console.log(`✅ Updated rules for: ${name}`);
            } catch (e) {
                console.log(`❌ Error updating ${name}: ${e.message}`);
            }
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
