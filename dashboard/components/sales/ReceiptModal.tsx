import { useRef } from 'react';
import { X, Printer } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { type Venta, type Cliente } from '@/lib/pocketbase';

// We need an interface for the items including product details
export interface VentaItemExtended {
    id: string;
    cantidad: number;
    precio_unitario: number;
    total: number;
    expand?: {
        producto?: {
            nombre: string;
            codigo_barras?: string;
        }
    }
}

interface ReceiptModalProps {
    venta: Venta & { expand?: { cliente?: Cliente; vendedor?: { nombre_completo: string } } };
    items: VentaItemExtended[];
    onClose: () => void;
}

export default function ReceiptModal({ venta, items, onClose }: ReceiptModalProps) {
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = () => {
        const printContent = printRef.current;
        if (printContent) {
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = printContent.innerHTML;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload(); // Reload to restore event listeners
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-bold text-gray-900">Recibo de Venta</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrint}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
                            title="Imprimir"
                        >
                            <Printer className="h-5 w-5" />
                        </button>
                        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto" ref={printRef}>
                    <div className="text-center mb-6">
                        <h1 className="text-xl font-bold uppercase tracking-wider">POS Dashboard</h1>
                        <p className="text-sm text-gray-500">Sucursal Principal</p>
                        <p className="text-sm text-gray-500">Calle Falsa 123, Ciudad</p>
                        <p className="text-sm text-gray-500">Tel: (555) 123-4567</p>
                    </div>

                    <div className="border-b border-dashed border-gray-300 pb-4 mb-4 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Folio:</span>
                            <span className="font-medium text-gray-900">{venta.folio}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Fecha:</span>
                            <span className="font-medium text-gray-900">{formatDate(venta.fecha)}</span>
                        </div>
                        {venta.expand?.cliente && (
                            <div className="flex justify-between">
                                <span className="text-gray-600">Cliente:</span>
                                <span className="font-medium text-gray-900">{venta.expand.cliente.nombre}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-gray-600">Atendido por:</span>
                            <span className="font-medium text-gray-900">{venta.expand?.vendedor?.nombre_completo || 'N/A'}</span>
                        </div>
                    </div>

                    <table className="w-full text-sm mb-4">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-2 font-medium text-gray-500">Art.</th>
                                <th className="text-center py-2 font-medium text-gray-500">Cant.</th>
                                <th className="text-right py-2 font-medium text-gray-500">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td className="py-2">
                                        <div className="font-medium text-gray-900">
                                            {item.expand?.producto?.nombre || 'Producto desconocido'}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {formatCurrency(item.precio_unitario)} c/u
                                        </div>
                                    </td>
                                    <td className="py-2 text-center text-gray-900">{item.cantidad}</td>
                                    <td className="py-2 text-right font-medium text-gray-900">
                                        {formatCurrency(item.total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="border-t border-dashed border-gray-300 pt-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-medium text-gray-900">{formatCurrency(venta.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Impuestos:</span>
                            <span className="font-medium text-gray-900">{formatCurrency(venta.impuestos)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Descuento:</span>
                            <span className="font-medium text-gray-900">-{formatCurrency(venta.descuento)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold mt-2 pt-2 border-t border-gray-200">
                            <span>Total:</span>
                            <span>{formatCurrency(venta.total)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 mt-1">
                            <span>Pendiente:</span>
                            <span>{formatCurrency(venta.saldo_pendiente)}</span>
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        {venta.folio && (
                            <div className="flex justify-center mb-2">
                                {/* Barcode equivalent would go here */}
                                <div className="h-8 bg-gray-800 w-48 rounded-sm"></div>
                            </div>
                        )}
                        <p className="text-xs text-gray-500">¡Gracias por su compra!</p>
                    </div>
                </div>

                <div className="p-4 border-t bg-gray-50 rounded-b-lg">
                    <button
                        onClick={onClose}
                        className="w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
