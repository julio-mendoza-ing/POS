import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

const ADMIN_EMAIL = 'admin@pos.local';
const ADMIN_PASS = 'admin123456';

async function main() {
    console.log('🚀 Iniciando creación de colecciones...');

    try {
        // 1. Autenticación
        console.log('1. Autenticando...');
        try {
            if (pb.admins) {
                await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
                console.log('   ✅ Auth Admin (Legacy) OK');
            } else {
                await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
                console.log('   ✅ Auth Superuser (New) OK');
            }
        } catch (e) {
            console.log('   ⚠️ Falló auth principal, intentando fallback...');
            try {
                // Fallback inverso por si acaso
                if (pb.admins) {
                    await pb.collection('_superusers').authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
                } else {
                    await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);
                }
                console.log('   ✅ Auth Fallback OK');
            } catch (e2) {
                console.error('   ❌ Error Auth Fatal:', e.message);
                throw e;
            }
        }

        // 2. Modificar colección users
        console.log('2. Actualizando users...');
        try {
            const users = await pb.collections.getOne('users');

            const newFields = [
                { name: 'nombre_completo', type: 'text', required: true, options: { min: 2, max: 200 } },
                { name: 'role', type: 'select', required: true, options: { values: ['admin', 'vendedor'], maxSelect: 1 } },
                { name: 'comision_porcentaje', type: 'number', required: false, options: { min: 0, max: 100 } }
            ];

            const currentFieldNames = users.schema.map(f => f.name);
            const fieldsToAdd = newFields.filter(f => !currentFieldNames.includes(f.name));

            if (fieldsToAdd.length > 0) {
                await pb.collections.update('users', {
                    schema: [
                        ...users.schema,
                        ...fieldsToAdd
                    ]
                });
                console.log('   ✅ Colección users actualizada');
            } else {
                console.log('   ℹ️ Colección users ya estaba actualizada');
            }
        } catch (e) {
            console.error('   ⚠️ Error users:', e.message);
        }

        // 3. Definir colecciones
        const collections = [
            {
                name: 'categorias',
                type: 'base',
                schema: [
                    { name: 'nombre', type: 'text', required: true, options: {} },
                    { name: 'color', type: 'text', required: false, options: {} },
                    { name: 'icono', type: 'text', required: false, options: {} }
                ],
                indexes: []
            },
            {
                name: 'productos',
                type: 'base',
                schema: [
                    { name: 'nombre', type: 'text', required: true, options: { min: 2, max: 200 } },
                    { name: 'descripcion', type: 'text', required: false, options: { max: 500 } },
                    { name: 'codigo_qr', type: 'text', required: true, options: { pattern: '^[A-Z0-9-]+$' } },
                    { name: 'codigo_barras', type: 'text', required: false, options: {} },
                    { name: 'sku', type: 'text', required: false, options: {} },
                    { name: 'precio_compra', type: 'number', required: true, options: { min: 0 } },
                    { name: 'precio_venta', type: 'number', required: true, options: { min: 0 } },
                    { name: 'stock', type: 'number', required: true, options: { min: 0 } },
                    { name: 'stock_minimo', type: 'number', required: true, options: { min: 0 } },
                    { name: 'activo', type: 'bool', required: true, options: {} },
                    { name: 'categoria', type: 'relation', required: false, options: { collectionId: 'categorias', cascadeDelete: false, maxSelect: 1 } },
                    { name: 'imagen', type: 'file', required: false, options: { maxSelect: 1, maxSize: 5242880 } }
                ],
                indexes: ['CREATE UNIQUE INDEX idx_codigo_qr ON productos (codigo_qr)', 'CREATE INDEX idx_nombre ON productos (nombre)']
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
                ],
                indexes: []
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
                    { name: 'vendedor', type: 'relation', required: true, options: { collectionId: 'users', cascadeDelete: false, maxSelect: 1 } },
                    { name: 'cliente', type: 'relation', required: false, options: { collectionId: 'clientes', cascadeDelete: false, maxSelect: 1 } },
                    { name: 'notas', type: 'text', required: false, options: {} }
                ],
                indexes: ['CREATE UNIQUE INDEX idx_folio ON ventas (folio)', 'CREATE INDEX idx_fecha ON ventas (fecha)']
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
                ],
                indexes: []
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
                ],
                indexes: []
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
                ],
                indexes: []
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
                ],
                indexes: []
            }
        ];

        for (const collection of collections) {
            console.log(`📦 Procesando colección: ${collection.name}...`);

            let exists = false;
            try {
                await pb.collections.getOne(collection.name);
                exists = true;
                console.log(`   ℹ️ La colección ${collection.name} ya existe.`);
            } catch (e) {
                if (e.status !== 404) throw e;
            }

            if (!exists) {
                // Resolver IDs de relaciones
                const finalSchema = [];
                for (const field of collection.schema) {
                    if (field.type === 'relation') {
                        try {
                            const relName = field.options.collectionId;
                            // Intentamos buscar por nombre (si API permite)
                            // Ojo: getUsers no es una colección standard, es system.
                            let relCollection;
                            if (relName === 'users') {
                                relCollection = await pb.collections.getOne('users');
                            } else {
                                relCollection = await pb.collections.getOne(relName);
                            }

                            field.options.collectionId = relCollection.id;
                            // console.log(`      ID resuelto para ${relName}: ${relCollection.id}`);
                        } catch (e) {
                            console.error(`      ❌ Error buscando relación ${field.options.collectionId}: ${e.message}`);
                            // Si falla, no podemos crear el campo validamente
                            throw e;
                        }
                    }
                    finalSchema.push(field);
                }
                collection.schema = finalSchema;

                try {
                    await pb.collections.create(collection);
                    console.log(`   ✅ Creada exitosamente: ${collection.name}`);
                } catch (e) {
                    console.error(`   ❌ Error creando ${collection.name}:`, e.message);
                }
            }
        }

        console.log('✨ Proceso finalizado');

    } catch (e) {
        console.error('❌ Error general:', e.message);
    }
}

main();
