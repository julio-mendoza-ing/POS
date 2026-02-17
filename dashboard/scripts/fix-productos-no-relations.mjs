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

        console.log('Fixing PRODUCTOS (No Relations)...');
        const col = await pb.collections.getOne('productos');

        let fields = [...col.fields]; // Should be just id + nombre

        // Check if we already have some fields to avoid duplicates if re-running
        const existingNames = fields.map(f => f.name);

        const newFields = [
            { name: 'descripcion', type: 'text', required: false },
            { name: 'codigo_qr', type: 'text', required: false },
            { name: 'codigo_barras', type: 'text', required: false },
            { name: 'sku', type: 'text', required: false },
            { name: 'precio_compra', type: 'number', required: false },
            { name: 'precio_venta', type: 'number', required: false },
            { name: 'stock', type: 'number', required: false },
            { name: 'stock_minimo', type: 'number', required: false },
            { name: 'activo', type: 'bool', required: false }
        ];

        for (const f of newFields) {
            if (!existingNames.includes(f.name)) {
                fields.push(f);
            }
        }

        await pb.collections.update(col.id, { fields: fields });
        console.log('✅ PRODUCTOS scalar fields updated.');

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
