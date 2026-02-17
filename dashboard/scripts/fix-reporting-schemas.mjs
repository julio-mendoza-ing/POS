import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    try {
        console.log('🔄 Authenticating...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

        // 1. VENTAS_ITEMS
        console.log('Checking/Fixing VENTAS_ITEMS...');
        try {
            let col;
            try {
                col = await pb.collections.getOne('ventas_items');
            } catch {
                console.log('Creating ventas_items collection...');
                col = await pb.collections.create({
                    name: 'ventas_items',
                    type: 'base',
                    schema: [] // v0.23: use fields in update or init
                });
            }

            const ventas = await pb.collections.getOne('ventas');
            const productos = await pb.collections.getOne('productos');

            await pb.collections.update(col.id, {
                fields: [
                    // System fields are auto-inc in update slightly, but let's be explicit about custom fields
                    { name: 'cantidad', type: 'number', required: true, min: 1 },
                    { name: 'precio_unitario', type: 'number', required: true, min: 0 },
                    { name: 'total', type: 'number', required: true, min: 0 },
                    {
                        name: 'venta',
                        type: 'relation',
                        required: true,
                        collectionId: ventas.id,
                        cascadeDelete: true, // If sale deleted, items deleted
                        maxSelect: 1
                    },
                    {
                        name: 'producto',
                        type: 'relation',
                        required: true,
                        collectionId: productos.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    }
                ]
            });
            console.log('✅ VENTAS_ITEMS updated.');

        } catch (e) {
            console.error('❌ VENTAS_ITEMS Error:', e.message);
        }

        // 2. PAGOS
        console.log('Checking/Fixing PAGOS...');
        try {
            let col;
            try {
                col = await pb.collections.getOne('pagos');
            } catch {
                console.log('Creating pagos collection...');
                col = await pb.collections.create({
                    name: 'pagos',
                    type: 'base'
                });
            }

            const ventas = await pb.collections.getOne('ventas');

            await pb.collections.update(col.id, {
                fields: [
                    { name: 'monto', type: 'number', required: true, min: 0 },
                    {
                        name: 'metodo_pago',
                        type: 'select',
                        required: true,
                        maxSelect: 1,
                        values: ['efectivo', 'tarjeta', 'transferencia', 'credito']
                    },
                    { name: 'fecha', type: 'date', required: true },
                    { name: 'referencia', type: 'text', required: false },
                    {
                        name: 'venta',
                        type: 'relation',
                        required: true,
                        collectionId: ventas.id,
                        cascadeDelete: true,
                        maxSelect: 1
                    }
                ]
            });
            console.log('✅ PAGOS updated.');

        } catch (e) {
            console.error('❌ PAGOS Error:', e.message);
        }

    } catch (e) {
        console.error('❌ Global Error:', e.message);
    }
}

main();
