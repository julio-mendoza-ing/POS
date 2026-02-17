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

        console.log('🔄 Fetching ALL collections...');
        const collections = await pb.collections.getFullList();

        // Print exact names
        collections.forEach(c => console.log(`"${c.name}" (${c.id})`));

        // Find loosely
        const productCol = collections.find(c => c.name.trim().toLowerCase() === 'productos');

        if (productCol) {
            console.log(`✅ FOUND "${productCol.name}" (${productCol.id})`);

            // Update
            let schema = productCol.schema || [];
            if (!schema.find(f => f.name === 'codigo_barras')) {
                console.log('✨ Adding codigo_barras...');
                schema.push({
                    name: 'codigo_barras',
                    type: 'text',
                    required: false,
                    options: { max: 50 }
                });

                await pb.collections.update(productCol.id, { schema: schema });
                console.log('✅ Updated!');
            } else {
                console.log('ℹ️ codigo_barras exists.');
            }
        } else {
            console.log('❌ Still not found.');
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
