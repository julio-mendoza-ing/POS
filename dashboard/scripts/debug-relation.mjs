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

        console.log('Debugging RELATION field...');
        const col = await pb.collections.getOne('productos');

        // Hardcoded ID from previous dump for CATEGORIAS
        const CAT_ID = 'pbc_2687480828';

        const fields = [...col.fields];
        // Remove if exists
        const cleanFields = fields.filter(f => f.name !== 'categoria');

        cleanFields.push({
            name: 'categoria',
            type: 'relation',
            required: false,
            presentable: false,
            options: {
                collectionId: CAT_ID,
                cascadeDelete: false,
                minSelect: null,
                maxSelect: 1,
                displayFields: null
            }
        });

        await pb.collections.update(col.id, { fields: cleanFields });
        console.log('✅ Relation success.');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
