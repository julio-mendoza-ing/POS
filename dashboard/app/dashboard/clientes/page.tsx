'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Cliente } from '@/lib/pocketbase';
import { formatCurrency } from '@/lib/utils';
import { Search, UserPlus, Phone, Mail, MapPin, CreditCard, Edit, Trash2, X, Save } from 'lucide-react';

export default function ClientesPage() {
    const router = useRouter();
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [currentCliente, setCurrentCliente] = useState<Partial<Cliente>>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadClientes();
    }, [router]);

    const loadClientes = async () => {
        try {
            const records = await pb.collection('clientes').getFullList<Cliente>({
                sort: '-created', // Now works!
            });
            setClientes(records);
        } catch (error) {
            console.error('Error cargando clientes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const data = {
                ...currentCliente,
                activo: currentCliente.activo ?? true,
                limite_credito: currentCliente.limite_credito ? Number(currentCliente.limite_credito) : 0,
                // credito_disponible is usually managed by backend or triggers but we can set init
                credito_disponible: currentCliente.id ? undefined : (currentCliente.limite_credito ? Number(currentCliente.limite_credito) : 0),
                saldo_pendiente: currentCliente.saldo_pendiente ? Number(currentCliente.saldo_pendiente) : 0,
            };

            if (currentCliente.id) {
                await pb.collection('clientes').update(currentCliente.id, data);
            } else {
                await pb.collection('clientes').create(data);
            }

            await loadClientes();
            setShowModal(false);
            setCurrentCliente({});
        } catch (error: any) {
            console.error('Error saving:', error);
            alert('Error al guardar: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este cliente?')) return;
        try {
            await pb.collection('clientes').delete(id);
            await loadClientes();
        } catch (error: any) {
            alert('Error al eliminar: ' + error.message);
        }
    };

    const openModal = (cliente?: Cliente) => {
        setCurrentCliente(cliente || {
            nombre: '',
            telefono: '',
            email: '',
            direccion: '',
            limite_credito: undefined, // Empty by default
            saldo_pendiente: 0,
            activo: true
        });
        setShowModal(true);
    };

    const filteredClientes = clientes.filter((c) =>
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.telefono?.includes(searchTerm) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Cargando clientes...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 space-y-6">
            <header className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
                    <p className="text-sm text-gray-500">Gestión de cartera y créditos</p>
                </div>
                <button
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                    onClick={() => openModal()}
                >
                    <UserPlus className="h-5 w-5 mr-2" />
                    Nuevo Cliente
                </button>
            </header>

            {/* Search */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, teléfono o email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>
            </div>

            {/* Grid de Tarjetas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClientes.map((cliente) => (
                    <div key={cliente.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden relative group">
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">{cliente.nombre}</h3>
                                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${cliente.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {cliente.activo ? 'Activo' : 'Inactivo'}
                                    </span>
                                </div>
                                <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                    <span className="font-bold text-lg">{cliente.nombre.charAt(0).toUpperCase()}</span>
                                </div>
                            </div>

                            <div className="space-y-2 text-sm text-gray-600">
                                {cliente.telefono && (
                                    <div className="flex items-center">
                                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                        {cliente.telefono}
                                    </div>
                                )}
                                {cliente.email && (
                                    <div className="flex items-center">
                                        <Mail className="h-4 w-4 mr-2 text-gray-400" />
                                        {cliente.email}
                                    </div>
                                )}
                                {cliente.direccion && (
                                    <div className="flex items-center">
                                        <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                                        <span className="truncate">{cliente.direccion}</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-5 pt-4 border-t border-gray-100">
                                <div className="flex items-center mb-2">
                                    <CreditCard className="h-4 w-4 mr-2 text-blue-500" />
                                    <span className="font-medium text-gray-900">Estado de Crédito</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500 text-xs">Crédito Disponible</p>
                                        <p className="font-semibold text-green-600">{formatCurrency(cliente.credito_disponible)}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">Saldo Pendiente</p>
                                        <p className={`font-semibold ${cliente.saldo_pendiente > 0 ? 'text-red-500' : 'text-gray-700'}`}>
                                            {formatCurrency(cliente.saldo_pendiente)}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${(cliente.saldo_pendiente / (cliente.limite_credito || 1)) > 0.8 ? 'bg-red-500' : 'bg-blue-500'
                                            }`}
                                        style={{ width: `${Math.min(((cliente.saldo_pendiente / (cliente.limite_credito || 1)) * 100), 100)}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-right text-gray-400 mt-1">
                                    Límite: {formatCurrency(cliente.limite_credito)}
                                </p>
                            </div>
                        </div>
                        <div className="bg-gray-50 px-5 py-3 flex justify-end gap-2 text-sm font-medium">
                            <button
                                onClick={() => openModal(cliente)}
                                className="text-blue-600 hover:text-blue-800 flex items-center"
                            >
                                <Edit className="h-4 w-4 mr-1" /> Editar
                            </button>
                            <button
                                onClick={() => handleDelete(cliente.id)}
                                className="text-red-600 hover:text-red-800 flex items-center"
                            >
                                <Trash2 className="h-4 w-4 mr-1" /> Eliminar
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredClientes.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500">No se encontraron clientes</p>
                </div>
            )}

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-900">
                                {currentCliente.id ? 'Editar Cliente' : 'Nuevo Cliente'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
                                <input
                                    required
                                    type="text"
                                    value={currentCliente.nombre || ''}
                                    onChange={e => setCurrentCliente({ ...currentCliente, nombre: e.target.value })}
                                    className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                                    <input
                                        type="tel"
                                        value={currentCliente.telefono || ''}
                                        onChange={e => setCurrentCliente({ ...currentCliente, telefono: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        value={currentCliente.email || ''}
                                        onChange={e => setCurrentCliente({ ...currentCliente, email: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Dirección</label>
                                <textarea
                                    value={currentCliente.direccion || ''}
                                    onChange={e => setCurrentCliente({ ...currentCliente, direccion: e.target.value })}
                                    rows={2}
                                    className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Límite de Crédito</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={currentCliente.limite_credito ?? ''}
                                    onChange={e => setCurrentCliente({ ...currentCliente, limite_credito: e.target.value === '' ? 0 : parseFloat(e.target.value) })}
                                    className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    placeholder="0.00"
                                />
                                <p className="text-xs text-gray-500 mt-1">Máximo crédito permitido para este cliente.</p>
                            </div>

                            <div>
                                <label className="flex items-center space-x-2 cursor-pointer mt-2">
                                    <input
                                        type="checkbox"
                                        checked={currentCliente.activo ?? true}
                                        onChange={e => setCurrentCliente({ ...currentCliente, activo: e.target.checked })}
                                        className="h-4 w-4 text-blue-600 rounded border-gray-300"
                                    />
                                    <span className="text-sm text-gray-700">Cliente Activo</span>
                                </label>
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
                                    {isSaving ? 'Guardando...' : 'Guardar Cliente'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
