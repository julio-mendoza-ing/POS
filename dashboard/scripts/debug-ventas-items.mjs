import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        console.log('Checking VENTAS_ITEMS schema...');
        try {
            const col = await pb.collections.getOne('ventas_items');
            console.log('Fields:', col.fields.map(f => f.name).join(', '));

            // detailed check for relations
            const productoField = col.fields.find(f => f.name === 'producto');
            const ventaField = col.fields.find(f => f.name === 'venta');

            console.log('Relation (producto):', productoField);
            console.log('Relation (venta):', ventaField);

        } catch (e) {
            console.error('❌ VENTAS_ITEMS not found or error:', e.message);
        }

        console.log('Checking PAGOS schema...');
        try {
            const col = await pb.collections.getOne('pagos');
            console.log('Fields:', col.fields.map(f => f.name).join(', '));
        } catch (e) {
            console.error('❌ PAGOS not found or error:', e.message);
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
