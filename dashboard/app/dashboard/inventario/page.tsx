'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Producto } from '@/lib/pocketbase';
import { Search, AlertTriangle, CheckCircle, Package, ArrowUpDown } from 'lucide-react';

export default function InventarioPage() {
    const router = useRouter();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLowStock, setFilterLowStock] = useState(false);

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadInventario();
    }, [router]);

    const loadInventario = async () => {
        try {
            const records = await pb.collection('productos').getFullList<Producto>({
                sort: 'nombre',
            });
            setProductos(records);
        } catch (error) {
            console.error('Error cargando inventario:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredProductos = productos.filter((p) => {
        const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku?.toLowerCase().includes(searchTerm.toLowerCase());

        if (filterLowStock) {
            return matchesSearch && p.stock <= p.stock_minimo;
        }
        return matchesSearch;
    });

    const lowStockCount = productos.filter(p => p.stock <= p.stock_minimo).length;

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Cargando inventario...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 space-y-6">
            <header className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
                    <p className="text-sm text-gray-500">Control de existencias y reabastecimiento</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-red-50 text-red-700 px-4 py-2 rounded-md flex items-center border border-red-100">
                        <AlertTriangle className="h-5 w-5 mr-2" />
                        <span className="font-bold mr-1">{lowStockCount}</span>
                        <span className="text-sm">Bajo Stock</span>
                    </div>
                </div>
            </header>

            {/* Controls */}
            <div className="bg-white p-4 rounded-lg shadow-sm flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Buscar por nombre o SKU..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div className="flex items-center">
                    <label className="flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="form-checkbox h-5 w-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300 transition duration-150 ease-in-out"
                            checked={filterLowStock}
                            onChange={(e) => setFilterLowStock(e.target.checked)}
                        />
                        <span className="ml-2 text-gray-700 text-sm">Ver solo bajo stock</span>
                    </label>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Producto
                                </th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Stock Actual
                                </th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Mínimo
                                </th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Valor Inventario
                                </th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Acciones</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredProductos.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        No hay productos que coincidan
                                    </td>
                                </tr>
                            ) : (
                                filteredProductos.map((p) => {
                                    const isLowStock = p.stock <= p.stock_minimo;
                                    return (
                                        <tr key={p.id} className={isLowStock ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-gray-50'}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
                                                        <Package className="h-6 w-6" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{p.nombre}</div>
                                                        <div className="text-xs text-gray-500">SKU: {p.sku || 'N/A'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`text-lg font-bold ${isLowStock ? 'text-red-700' : 'text-gray-900'}`}>
                                                    {p.stock}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                                                {p.stock_minimo}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {isLowStock ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        <AlertTriangle className="h-3 w-3 mr-1" /> Reabastecer
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        <CheckCircle className="h-3 w-3 mr-1" /> OK
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                                                ${(p.stock * p.precio_venta).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button className="text-blue-600 hover:text-blue-900 flex items-center justify-end w-full">
                                                    <ArrowUpDown className="h-4 w-4 mr-1" /> Ajustar
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
