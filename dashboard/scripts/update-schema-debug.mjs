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
            console.log('⚠️ Admin auth failed, trying superuser...');
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        }
        console.log('✅ Authenticated.');

        console.log('🔄 Listing collections...');
        const collections = await pb.collections.getFullList();

        const productosCol = collections.find(c => c.name === 'productos');

        if (!productosCol) {
            console.error('❌ Collection "productos" NOT found in list!');
            console.log('Available:', collections.map(c => c.name));
            return;
        }

        console.log(`✅ Found "productos" (ID: ${productosCol.id})`);

        // Check schema
        let schema = productosCol.schema || [];

        // Add codigo_barras if missing
        let changed = false;
        if (!schema.find(f => f.name === 'codigo_barras')) {
            console.log('✨ Adding "codigo_barras"...');
            schema.push({
                name: 'codigo_barras',
                type: 'text',
                required: false,
                options: { max: 50 },
                id: 'codigo_barras_gen' // Sometimes helpful to provide ID or let PB generate
            });
            changed = true;
        }

        // Add descripcion if missing
        if (!schema.find(f => f.name === 'descripcion')) {
            console.log('✨ Adding "descripcion"...');
            schema.push({
                name: 'descripcion',
                type: 'text',
                required: false,
                options: {}
            });
            changed = true;
        }

        if (changed) {
            console.log('🔄 Updating collection schema...');
            await pb.collections.update(productosCol.id, { schema: schema });
            console.log('✅ Schema updated successfully!');
        } else {
            console.log('ℹ️ No changes needed.');
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
