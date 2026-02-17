import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

const REQUIRED = [
    'users',
    'categorias',
    'productos',
    'clientes',
    'ventas',
    'ventas_items',
    'pagos',
    'creditos',
    'notificaciones'
];

async function main() {
    try {
        console.log('--- Verificando Colecciones ---');

        // Auth fallback logic
        try {
            await pb.admins.authWithPassword('admin@pos.local', 'admin123456');
        } catch (e) {
            await pb.collection('_superusers').authWithPassword('admin@pos.local', 'admin123456');
        }

        const collections = await pb.collections.getFullList();
        const existingNames = collections.map(c => c.name);

        console.log(`Total colecciones encontradas: ${collections.length}`);

        const missing = REQUIRED.filter(name => !existingNames.includes(name));

        if (missing.length === 0) {
            console.log('✅ TODAS las colecciones requeridas existen.');
            collections.forEach(c => console.log(`   - ${c.name} (${c.type})`));
        } else {
            console.error('❌ Faltan colecciones:', missing);
            console.log('Existentes:', existingNames);
        }

    } catch (e) {
        console.error('❌ Error fatal:', e.message);
    }
}

main();
