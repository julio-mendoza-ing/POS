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

        console.log('Fixing REMAINING Schemas...');

        // 1. Productos Relation (Clean retry)
        try {
            const col = await pb.collections.getOne('productos');
            const cat = await pb.collections.getOne('categorias');

            // Remove if exists to be clean (though filter(system) handles it conceptually, we need to append)
            // But we can just append if not exists.

            const fields = [...col.fields];
            if (!fields.find(f => f.name === 'categoria')) {
                fields.push({
                    name: 'categoria',
                    type: 'relation',
                    required: false,
                    presentable: false,
                    options: {
                        collectionId: cat.id,
                        cascadeDelete: false,
                        maxSelect: 1,
                        // displayFields: [] // Omit
                    }
                });
                await pb.collections.update(col.id, { fields: fields });
                console.log('✅ Productos: Categoria relation added.');
            } else {
                console.log('ℹ️ Productos: Categoria relation already exists.');
            }
        } catch (e) {
            console.error('❌ Productos Relation Failed:', e.message);
            if (e.data) console.log(JSON.stringify(e.data, null, 2));
        }

        // 2. Ventas (Full update)
        try {
            const col = await pb.collections.getOne('ventas');
            const cli = await pb.collections.getOne('clientes');
            const users = await pb.collections.getOne('users'); // users usually has id pbc_...

            const fields = [
                ...col.fields.filter(f => f.system),
                { name: 'folio', type: 'text', required: true, presentable: true },
                { name: 'fecha', type: 'date', required: true },
                { name: 'subtotal', type: 'number', required: true },
                { name: 'impuestos', type: 'number', required: true },
                { name: 'descuento', type: 'number', required: true },
                { name: 'total', type: 'number', required: true },
                { name: 'total_pagado', type: 'number', required: true },
                { name: 'saldo_pendiente', type: 'number', required: true },
                { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'], maxSelect: 1 } },
                {
                    name: 'vendedor', type: 'relation', required: true, options: {
                        collectionId: users.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    }
                },
                {
                    name: 'cliente', type: 'relation', required: false, options: {
                        collectionId: cli.id,
                        cascadeDelete: false,
                        maxSelect: 1
                    }
                },
                { name: 'notas', type: 'text', required: false }
            ];

            await pb.collections.update(col.id, { fields: fields });
            console.log('✅ Ventas schema updated.');

        } catch (e) {
            console.error('❌ Ventas Update Failed:', e.message);
            if (e.data) console.log(JSON.stringify(e.data, null, 2));
        }

    } catch (e) {
        console.error('❌ Error:', e.message);
    }
}

main();
