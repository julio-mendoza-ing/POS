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

        console.log('Debugging RELATION field (FLATTENED)...');
        const col = await pb.collections.getOne('productos');
        const CAT_ID = 'pbc_2687480828'; // Hardcoded Categorias ID

        const fields = [...col.fields];
        const cleanFields = fields.filter(f => f.name !== 'categoria');

        cleanFields.push({
            name: 'categoria',
            type: 'relation',
            required: false,
            presentable: false,
            // FLATTENED OPTIONS
            collectionId: CAT_ID,
            cascadeDelete: false,
            maxSelect: 1,
            minSelect: 0,
            displayFields: []
        });

        await pb.collections.update(col.id, { fields: cleanFields });
        console.log('✅ Relation success (FLATTENED).');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
