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

        console.log('🔥 FORCING SCHEMA UPDATE FOR CATEGORIAS...');

        // 1. Get ID
        const col = await pb.collections.getOne('categorias');
        console.log(`Target: ${col.id}`);

        // 2. Define Schema explicitly as JSON array (simulating import)
        const newSchema = [
            {
                "system": false,
                "id": "cat_nombre",
                "name": "nombre",
                "type": "text",
                "required": true,
                "presentable": true,
                "unique": false,
                "options": {
                    "min": null,
                    "max": null,
                    "pattern": ""
                }
            },
            {
                "system": false,
                "id": "cat_color",
                "name": "color",
                "type": "text",
                "required": false,
                "presentable": false,
                "unique": false,
                "options": {
                    "min": null,
                    "max": null,
                    "pattern": ""
                }
            },
            {
                "system": false,
                "id": "cat_icono",
                "name": "icono",
                "type": "text",
                "required": false,
                "presentable": false,
                "unique": false,
                "options": {
                    "min": null,
                    "max": null,
                    "pattern": ""
                }
            }
        ];

        // 3. Update with forced schema
        await pb.collections.update(col.id, {
            schema: newSchema
        });

        console.log('✅ Update command sent.');

        // 4. Verify immediately
        const updated = await pb.collections.getOne('categorias');
        console.log('Current fields:', updated.schema.map(f => f.name).join(', '));

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
