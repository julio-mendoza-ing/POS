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

        const expected = {
            'categorias': ['nombre', 'color'],
            'productos': ['nombre', 'codigo_qr', 'precio_venta', 'categoria'],
            'clientes': ['nombre', 'limite_credito'],
            'ventas': ['folio', 'total', 'vendedor']
        };

        console.log('🔍 VERIFICATION REPORT:');

        for (const [colName, fields] of Object.entries(expected)) {
            try {
                const col = await pb.collections.getOne(colName);
                const fieldsList = col.fields || [];
                const schemaFields = fieldsList.map(f => f.name);

                const missing = fields.filter(f => !schemaFields.includes(f));

                if (missing.length === 0) {
                    console.log(`✅ [${colName}]: OK (${fieldsList.length} fields)`);
                } else {
                    console.log(`❌ [${colName}]: MISSING -> ${missing.join(', ')}`);
                }
            } catch (e) {
                console.log(`❌ [${colName}]: NOT FOUND (${e.message})`);
            }
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
