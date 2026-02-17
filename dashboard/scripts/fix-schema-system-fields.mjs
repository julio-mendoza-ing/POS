import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        const collections = ['productos', 'clientes', 'ventas', 'categorias'];

        for (const colName of collections) {
            console.log(`Processing ${colName}...`);
            try {
                const col = await pb.collections.getOne(colName);

                // Check if created is in fields
                const hasCreated = col.fields.find(f => f.name === 'created');

                if (!hasCreated) {
                    console.log(`  Adding "created/updated" to ${colName}...`);
                    await pb.collections.update(col.id, {
                        fields: [
                            ...col.fields,
                            {
                                name: 'created',
                                type: 'autodate',
                                onCreate: true,
                                onUpdate: false,
                                system: false
                            },
                            {
                                name: 'updated',
                                type: 'autodate',
                                onCreate: true,
                                onUpdate: true,
                                system: false
                            }
                        ]
                    });
                    console.log(`  ✅ ${colName} updated.`);
                } else {
                    console.log(`  ℹ️ ${colName} already has fields.`);
                }
            } catch (e) {
                console.error(`  ❌ Error processing ${colName}:`, e.message);
            }
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
