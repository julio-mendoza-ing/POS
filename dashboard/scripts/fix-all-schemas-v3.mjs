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
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
        }

        console.log('🔥 FIXING ALL SCHEMAS (v3)...');

        // 1. Categorias
        {
            const col = await pb.collections.getOne('categorias');
            console.log(`Updating ${col.name}...`);
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'nombre', type: 'text', required: true, presentable: true },
                    { name: 'color', type: 'text', required: false },
                    { name: 'icono', type: 'text', required: false }
                ]
            });
            console.log(`✅ ${col.name} updated.`);
        }

        // 2. Clientes
        let clientesId;
        {
            const col = await pb.collections.getOne('clientes');
            clientesId = col.id;
            console.log(`Updating ${col.name}...`);
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'nombre', type: 'text', required: true, presentable: true },
                    { name: 'telefono', type: 'text', required: false },
                    { name: 'email', type: 'email', required: false },
                    { name: 'direccion', type: 'text', required: false },
                    { name: 'limite_credito', type: 'number', required: true },
                    { name: 'credito_disponible', type: 'number', required: true },
                    { name: 'saldo_pendiente', type: 'number', required: true },
                    { name: 'activo', type: 'bool', required: true },
                    { name: 'notas', type: 'text', required: false }
                ]
            });
            console.log(`✅ ${col.name} updated.`);
        }

        // 3. Productos
        {
            const col = await pb.collections.getOne('productos');
            const catCol = await pb.collections.getOne('categorias');
            console.log(`Updating ${col.name}...`);
            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'nombre', type: 'text', required: true, presentable: true },
                    { name: 'descripcion', type: 'text', required: false },
                    { name: 'codigo_qr', type: 'text', required: true },
                    { name: 'codigo_barras', type: 'text', required: false },
                    { name: 'sku', type: 'text', required: false },
                    { name: 'precio_compra', type: 'number', required: true },
                    { name: 'precio_venta', type: 'number', required: true },
                    { name: 'stock', type: 'number', required: true },
                    { name: 'stock_minimo', type: 'number', required: true },
                    { name: 'activo', type: 'bool', required: true },
                    {
                        name: 'categoria', type: 'relation', required: false, options: {
                            collectionId: catCol.id,
                            cascadeDelete: false,
                            maxSelect: 1
                        }
                    },
                    { name: 'imagen', type: 'file', required: false }
                ]
            });
            console.log(`✅ ${col.name} updated.`);
        }

        // 4. Ventas
        {
            const col = await pb.collections.getOne('ventas');
            const users = await pb.collections.getOne('users');
            console.log(`Updating ${col.name}...`);

            await pb.collections.update(col.id, {
                fields: [
                    ...col.fields.filter(f => f.system),
                    { name: 'folio', type: 'text', required: true },
                    { name: 'fecha', type: 'date', required: true },
                    { name: 'subtotal', type: 'number', required: true },
                    { name: 'impuestos', type: 'number', required: true },
                    { name: 'descuento', type: 'number', required: true },
                    { name: 'total', type: 'number', required: true },
                    { name: 'total_pagado', type: 'number', required: true },
                    { name: 'saldo_pendiente', type: 'number', required: true },
                    { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'] } },
                    {
                        name: 'vendedor', type: 'relation', required: true, options: {
                            collectionId: users.id,
                            cascadeDelete: false,
                            maxSelect: 1
                        }
                    },
                    {
                        name: 'cliente', type: 'relation', required: false, options: {
                            collectionId: clientesId, // reused from above
                            cascadeDelete: false,
                            maxSelect: 1
                        }
                    },
                    { name: 'notas', type: 'text', required: false }
                ]
            });
            console.log(`✅ ${col.name} updated.`);
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
        if (e.data) console.log(JSON.stringify(e.data, null, 2));
    }
}

main();
