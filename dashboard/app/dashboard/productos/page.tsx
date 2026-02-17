'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Producto, type Categoria } from '@/lib/pocketbase';
import { formatCurrency } from '@/lib/utils';
import { Plus, Search, Edit, Trash2, X, Save, Barcode } from 'lucide-react';

interface ProductoExpanded extends Producto {
    expand?: {
        categoria?: Categoria;
    };
}

export default function ProductosPage() {
    const router = useRouter();
    const [productos, setProductos] = useState<ProductoExpanded[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Partial<Producto>>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            console.log('Fetching data...');
            // Fetch categories first
            const cats = await pb.collection('categorias').getFullList<Categoria>({ sort: 'nombre' });
            setCategorias(cats);
            console.log('Categorías loaded:', cats);

            // Fetch products separately to debug
            try {
                const prods = await pb.collection('productos').getFullList<ProductoExpanded>({
                    sort: '-created',
                    expand: 'categoria'
                });
                setProductos(prods);
                console.log('Productos loaded:', prods);
            } catch (pError: any) {
                console.error('Error fetching products:', pError);
                if (pError.data) console.error('Product Error Data:', pError.data);

                // Fallback: fetch without expand
                const basicProds = await pb.collection('productos').getFullList<ProductoExpanded>({ sort: '-created' });
                setProductos(basicProds);
            }

        } catch (error) {
            console.error('Error loading data (cats):', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const data = {
                ...currentProduct,
                activo: currentProduct.activo ?? true,
                stock: Number(currentProduct.stock),
                stock_minimo: Number(currentProduct.stock_minimo),
                precio_compra: Number(currentProduct.precio_compra),
                precio_venta: Number(currentProduct.precio_venta),
            };

            if (currentProduct.id) {
                await pb.collection('productos').update(currentProduct.id, data);
            } else {
                await pb.collection('productos').create(data);
            }

            await loadData();
            setShowModal(false);
            setCurrentProduct({});
        } catch (error: any) {
            console.error('Error saving:', error);
            alert('Error al guardar: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este producto?')) return;
        try {
            await pb.collection('productos').delete(id);
            await loadData();
        } catch (error: any) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const openModal = (product?: Producto) => {
        setCurrentProduct(product || {
            nombre: '',
            codigo_qr: '',
            codigo_barras: '',
            precio_compra: undefined,
            precio_venta: undefined,
            stock: undefined,
            stock_minimo: 5,
            activo: true,
            categoria: '' // Don't auto-select first one, force user to choose
        });
        setShowModal(true);
    };

    const filteredProductos = productos.filter((p) =>
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.codigo_qr?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.codigo_barras?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) return <div className="p-8 text-center">Cargando...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <header className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
                    <p className="text-sm text-gray-500">Gestión de catálogo e inventario</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Nuevo Producto
                </button>
            </header>

            {/* Search */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, código QR o barras..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Códigos</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredProductos.map((producto) => (
                            <tr key={producto.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{producto.nombre}</div>
                                    <div className="text-xs text-gray-500">{producto.expand?.categoria?.nombre || 'Sin categoría'}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    <div className="flex flex-col gap-1">
                                        <span title="QR">{producto.codigo_qr}</span>
                                        {producto.codigo_barras && (
                                            <span className="flex items-center text-xs bg-gray-100 px-1 rounded w-fit">
                                                <Barcode className="h-3 w-3 mr-1" /> {producto.codigo_barras}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">
                                    {formatCurrency(producto.precio_venta)}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`px-2 py-1 text-xs rounded-full font-semibold ${producto.stock <= producto.stock_minimo ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                        }`}>
                                        {producto.stock}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`h-2 w-2 rounded-full inline-block ${producto.activo ? 'bg-green-500' : 'bg-gray-400'}`} />
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => openModal(producto)} className="text-blue-600 hover:text-blue-900">
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(producto.id)} className="text-red-600 hover:text-red-900">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-900">
                                {currentProduct.id ? 'Editar Producto' : 'Nuevo Producto'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Nombre del Producto</label>
                                    <input
                                        required
                                        type="text"
                                        value={currentProduct.nombre || ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, nombre: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Código QR (Único)</label>
                                    <input
                                        required
                                        type="text"
                                        value={currentProduct.codigo_qr || ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, codigo_qr: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Código de Barras</label>
                                    <input
                                        type="text"
                                        value={currentProduct.codigo_barras || ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, codigo_barras: e.target.value })}
                                        placeholder="Escanea o escribe..."
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Precio Compra</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={currentProduct.precio_compra ?? ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, precio_compra: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Precio Venta</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={currentProduct.precio_venta ?? ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, precio_venta: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Stock Actual</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        value={currentProduct.stock ?? ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, stock: e.target.value === '' ? 0 : parseInt(e.target.value) })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                        placeholder="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Stock Mínimo</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        value={currentProduct.stock_minimo ?? ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, stock_minimo: e.target.value === '' ? 0 : parseInt(e.target.value) })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                        placeholder="5"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Categoría</label>
                                    <select
                                        value={currentProduct.categoria || ''}
                                        onChange={e => setCurrentProduct({ ...currentProduct, categoria: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    >
                                        <option value="">-- Seleccionar Categoría --</option>
                                        {categorias.length === 0 && <option disabled>No hay categorías registradas</option>}
                                        {categorias.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={currentProduct.activo || false}
                                            onChange={e => setCurrentProduct({ ...currentProduct, activo: e.target.checked })}
                                            className="h-4 w-4 text-blue-600 rounded border-gray-300"
                                        />
                                        <span className="text-sm text-gray-700">Producto Activo</span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    {isSaving ? 'Guardando...' : 'Guardar Producto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
