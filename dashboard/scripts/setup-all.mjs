import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    console.log('🏁 Starting Setup All...');

    // 1. Auth
    try {
        try {
            await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
            console.log('✅ Auth Admin');
        } catch (e) {
            await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
            console.log('✅ Auth Superuser');
        }
    } catch (e) {
        console.error('❌ Auth Failed:', e.message);
        return;
    }

    // 2. Resolve Users
    let usersId;
    try {
        const u = await pb.collections.getOne('users');
        usersId = u.id;
        console.log('✅ Users Collection ID:', usersId);

        // Update users schema
        try {
            await pb.collections.update('users', {
                schema: [
                    ...u.schema,
                    { name: 'nombre_completo', type: 'text', required: true, options: { min: 2, max: 200 } },
                    { name: 'role', type: 'select', required: true, options: { values: ['admin', 'vendedor'], maxSelect: 1 } },
                    { name: 'comision_porcentaje', type: 'number', required: false, options: { min: 0, max: 100 } }
                ]
            });
            console.log('✅ Users Schema Updated');
        } catch (e) {
            console.log('ℹ️ Users schema update skipped/failed:', e.message);
        }
    } catch (e) {
        console.error('❌ Failed to get users collection:', e.message);
        return;
    }

    // 3. Define Collections (Order matters)
    const definitions = [
        {
            name: 'categorias',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: {} },
                { name: 'color', type: 'text', required: false, options: {} },
                { name: 'icono', type: 'text', required: false, options: {} }
            ]
        },
        {
            name: 'productos',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'codigo_qr', type: 'text', required: true, options: { pattern: '^[A-Z0-9-]+$' } },
                { name: 'precio_compra', type: 'number', required: true, options: { min: 0 } },
                { name: 'precio_venta', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock', type: 'number', required: true, options: { min: 0 } },
                { name: 'stock_minimo', type: 'number', required: true, options: { min: 0 } },
                { name: 'activo', type: 'bool', required: true, options: {} },
                // Relations
                { name: 'categoria', type: 'relation', required: false, options: { collectionId: 'categorias', cascadeDelete: false, maxSelect: 1 } },
                { name: 'imagen', type: 'file', required: false, options: { maxSelect: 1, maxSize: 5242880 } }
            ],
            indexes: ['CREATE UNIQUE INDEX idx_codigo_qr ON productos (codigo_qr)']
        },
        {
            name: 'clientes',
            type: 'base',
            schema: [
                { name: 'nombre', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'telefono', type: 'text', required: false, options: { pattern: '^[0-9]{10}$' } },
                { name: 'email', type: 'email', required: false, options: {} },
                { name: 'direccion', type: 'text', required: false, options: {} },
                { name: 'limite_credito', type: 'number', required: true, options: { min: 0 } },
                { name: 'credito_disponible', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_pendiente', type: 'number', required: true, options: { min: 0 } },
                { name: 'activo', type: 'bool', required: true, options: {} },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        },
        {
            name: 'ventas',
            type: 'base',
            schema: [
                { name: 'folio', type: 'text', required: true, options: { pattern: '^V-[0-9]{6}$' } },
                { name: 'fecha', type: 'date', required: true, options: {} },
                { name: 'subtotal', type: 'number', required: true, options: { min: 0 } },
                { name: 'impuestos', type: 'number', required: true, options: { min: 0 } },
                { name: 'descuento', type: 'number', required: true, options: { min: 0 } },
                { name: 'total', type: 'number', required: true, options: { min: 0 } },
                { name: 'total_pagado', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_pendiente', type: 'number', required: true, options: { min: 0 } },
                { name: 'estado', type: 'select', required: true, options: { values: ['completada', 'pendiente_pago', 'cancelada'], maxSelect: 1 } },
                // Relations
                { name: 'vendedor', type: 'relation', required: true, options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 } },
                { name: 'cliente', type: 'relation', required: false, options: { collectionId: 'clientes', cascadeDelete: false, maxSelect: 1 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ],
            indexes: ['CREATE UNIQUE INDEX idx_folio ON ventas (folio)']
        },
        {
            name: 'ventas_items',
            type: 'base',
            schema: [
                { name: 'venta', type: 'relation', required: true, options: { collectionId: 'ventas', cascadeDelete: true, maxSelect: 1 } },
                { name: 'producto', type: 'relation', required: true, options: { collectionId: 'productos', cascadeDelete: false, maxSelect: 1 } },
                { name: 'cantidad', type: 'number', required: true, options: { min: 1 } },
                { name: 'precio_unitario', type: 'number', required: true, options: { min: 0 } },
                { name: 'subtotal', type: 'number', required: true, options: { min: 0 } }
            ]
        },
        {
            name: 'pagos',
            type: 'base',
            schema: [
                { name: 'venta', type: 'relation', required: true, options: { collectionId: 'ventas', cascadeDelete: false, maxSelect: 1 } },
                { name: 'fecha', type: 'date', required: true, options: {} },
                { name: 'monto', type: 'number', required: true, options: { min: 0 } },
                { name: 'metodo_pago', type: 'select', required: true, options: { values: ['efectivo', 'tarjeta', 'transferencia'], maxSelect: 1 } },
                { name: 'referencia', type: 'text', required: false, options: { max: 100 } },
                { name: 'comprobante', type: 'file', required: false, options: { maxSelect: 1, maxSize: 5242880 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        },
        {
            name: 'creditos',
            type: 'base',
            schema: [
                { name: 'cliente', type: 'relation', required: true, options: { collectionId: 'clientes', cascadeDelete: false, maxSelect: 1 } },
                { name: 'venta', type: 'relation', required: false, options: { collectionId: 'ventas', cascadeDelete: false, maxSelect: 1 } },
                { name: 'tipo', type: 'select', required: true, options: { values: ['cargo', 'abono'], maxSelect: 1 } },
                { name: 'monto', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_anterior', type: 'number', required: true, options: { min: 0 } },
                { name: 'saldo_nuevo', type: 'number', required: true, options: { min: 0 } },
                { name: 'notas', type: 'text', required: false, options: {} }
            ]
        },
        {
            name: 'notificaciones',
            type: 'base',
            schema: [
                { name: 'tipo', type: 'select', required: true, options: { values: ['restock', 'pago_vencido', 'limite_credito'], maxSelect: 1 } },
                { name: 'prioridad', type: 'select', required: true, options: { values: ['baja', 'media', 'alta'], maxSelect: 1 } },
                { name: 'titulo', type: 'text', required: true, options: { max: 200 } },
                { name: 'mensaje', type: 'text', required: true, options: { max: 500 } },
                { name: 'leida', type: 'bool', required: true, options: {} },
                { name: 'entidad_id', type: 'text', required: false, options: {} },
                { name: 'entidad_tipo', type: 'select', required: false, options: { values: ['producto', 'cliente', 'venta'], maxSelect: 1 } }
            ]
        }
    ];

    // 4. Loop
    for (const col of definitions) {
        console.log(`📦 Check ${col.name}...`);

        let exists = false;
        try {
            await pb.collections.getOne(col.name);
            exists = true;
            console.log(`   ✅ Exists: ${col.name}`);
        } catch (e) {
            if (e.status !== 404) {
                console.error(`   ❌ Error checking ${col.name}:`, e.message);
                continue; // skip
            }
        }

        if (!exists) {
            console.log(`   ✨ Creating ${col.name}...`);
            // Resolve relations
            for (const f of col.schema) {
                if (f.type === 'relation') {
                    const targetName = f.options.collectionId;
                    try {
                        let targetId;
                        if (targetName === 'users') {
                            targetId = usersId;
                        } else {
                            // Find existing collection by name
                            const t = await pb.collections.getOne(targetName);
                            targetId = t.id;
                        }
                        f.options.collectionId = targetId;
                        // console.log(`      Resolved ${targetName} -> ${targetId}`);
                    } catch (e) {
                        console.error(`      ❌ Failed to resolve relation ${targetName}:`, e.message);
                        // Abort creation of this col if dependency missing
                        exists = true; // Hack to skip creation try
                        break;
                    }
                }
            }

            if (!exists) { // If not aborted
                try {
                    await pb.collections.create(col);
                    console.log(`   ✅ Created ${col.name}`);
                } catch (e) {
                    console.error(`   ❌ Create Failed ${col.name}:`, e.message);
                    if (e.data) console.log(JSON.stringify(e.data, null, 2));
                }
            }
        }
    }
}

main();
