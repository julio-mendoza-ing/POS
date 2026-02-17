'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Venta, type Cliente } from '@/lib/pocketbase';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Search, Calendar, Filter } from 'lucide-react';
import ReceiptModal, { type VentaItemExtended } from '@/components/sales/ReceiptModal';

interface VentaExpanded extends Venta {
    expand?: {
        cliente?: Cliente;
        vendedor?: { nombre_completo: string; email: string };
    };
}

export default function VentasPage() {
    const router = useRouter();
    const [ventas, setVentas] = useState<VentaExpanded[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('todos');

    // Receipt Modal State
    const [selectedVenta, setSelectedVenta] = useState<VentaExpanded | null>(null);
    const [ventaItems, setVentaItems] = useState<VentaItemExtended[]>([]);
    const [isLoadingReceipt, setIsLoadingReceipt] = useState(false);

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadVentas();
    }, [router]);

    const loadVentas = async () => {
        setIsLoading(true);
        try {
            const records = await pb.collection('ventas').getFullList<VentaExpanded>({
                sort: '-created',
                expand: 'cliente,vendedor',
            });
            setVentas(records);
        } catch (error) {
            console.error('Error cargando ventas:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenReceipt = async (venta: VentaExpanded) => {
        setSelectedVenta(venta);
        setIsLoadingReceipt(true);
        try {
            const items = await pb.collection('ventas_items').getFullList<VentaItemExtended>({
                filter: `venta = "${venta.id}"`,
                expand: 'producto'
            });
            setVentaItems(items);
        } catch (error) {
            console.error('Error cargando items de venta:', error);
            alert('No se pudieron cargar los detalles de la venta.');
        } finally {
            setIsLoadingReceipt(false);
        }
    };

    const handleCloseReceipt = () => {
        setSelectedVenta(null);
        setVentaItems([]);
    };

    const filteredVentas = ventas.filter((venta) => {
        const matchesSearch =
            venta.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
            venta.expand?.cliente?.nombre.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'todos' || venta.estado === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completada': return 'bg-green-100 text-green-800';
            case 'pendiente_pago': return 'bg-yellow-100 text-yellow-800';
            case 'cancelada': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'completada': return 'Completada';
            case 'pendiente_pago': return 'Pendiente';
            case 'cancelada': return 'Cancelada';
            default: return status;
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 space-y-6">
            <header className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Ventas</h1>
                    <p className="text-sm text-gray-500">Historial de transacciones y pedidos</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={loadVentas}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm font-medium"
                    >
                        Refrescar
                    </button>
                    {/* Botón de Nueva Venta podría ir aquí si fuera el dashboard transaccional */}
                </div>
            </header>

            {/* Filtros */}
            <div className="bg-white p-4 rounded-lg shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Buscar por folio o cliente..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex items-center">
                        <Filter className="h-4 w-4 text-gray-500 mr-2" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        >
                            <option value="todos">Todos los estados</option>
                            <option value="completada">Completadas</option>
                            <option value="pendiente_pago">Pendientes</option>
                            <option value="cancelada">Canceladas</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Tabla */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Folio / Fecha
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Cliente
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Vendedor
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total
                                </th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Acciones</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredVentas.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Calendar className="h-12 w-12 mb-2 text-gray-300" />
                                            <p className="text-lg font-medium">No se encontraron ventas</p>
                                            <p className="text-sm">Intenta ajustar los filtros de búsqueda</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredVentas.map((venta) => (
                                    <tr key={venta.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-blue-600">{venta.folio}</div>
                                            <div className="text-xs text-gray-500">{formatDate(venta.fecha)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {venta.expand?.cliente?.nombre || 'Público General'}
                                            </div>
                                            {venta.expand?.cliente?.telefono && (
                                                <div className="text-xs text-gray-500">{venta.expand.cliente.telefono}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {venta.expand?.vendedor?.nombre_completo || 'Desconocido'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(venta.estado)}`}>
                                                {getStatusLabel(venta.estado)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="text-gray-900">{formatCurrency(venta.total)}</div>
                                            {venta.saldo_pendiente > 0 && (
                                                <div className="text-xs text-red-500 font-normal">
                                                    Deben: {formatCurrency(venta.saldo_pendiente)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleOpenReceipt(venta)}
                                                className="text-blue-600 hover:text-blue-900 font-medium"
                                            >
                                                Ver Recibo
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-sm text-gray-500">
                    Mostrando {filteredVentas.length} registros
                </div>
            </div>

            {/* Receipt Modal */}
            {selectedVenta && !isLoadingReceipt && (
                <ReceiptModal
                    venta={selectedVenta}
                    items={ventaItems}
                    onClose={handleCloseReceipt}
                />
            )}
        </div>
    );
}
