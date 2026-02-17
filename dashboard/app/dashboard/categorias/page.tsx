'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Categoria } from '@/lib/pocketbase';
import { Plus, Edit, Trash2, X, Save, Tag } from 'lucide-react';

export default function CategoriasPage() {
    const router = useRouter();
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [currentCat, setCurrentCat] = useState<Partial<Categoria>>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadCategorias();
    }, [router]);

    const loadCategorias = async () => {
        try {
            const records = await pb.collection('categorias').getFullList<Categoria>({
                sort: 'nombre',
            });
            setCategorias(records);
        } catch (error) {
            console.error('Error cargando categorias:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (currentCat.id) {
                await pb.collection('categorias').update(currentCat.id, currentCat);
            } else {
                await pb.collection('categorias').create(currentCat);
            }
            await loadCategorias();
            setShowModal(false);
            setCurrentCat({});
        } catch (error: any) {
            alert('Error: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Seguro? Esto no eliminará los productos, pero quedarían sin categoría.')) return;
        try {
            await pb.collection('categorias').delete(id);
            await loadCategorias();
        } catch (error: any) {
            alert('Error: ' + error.message);
        }
    };

    const openModal = (cat?: Categoria) => {
        setCurrentCat(cat || { nombre: '', color: '#3B82F6' });
        setShowModal(true);
    };

    if (isLoading) return <div className="p-8 text-center">Cargando...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <header className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Categorías</h1>
                    <p className="text-sm text-gray-500">Organiza tus productos</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Nueva Categoría
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorias.map((cat) => (
                    <div key={cat.id} className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center border border-l-4" style={{ borderLeftColor: cat.color || '#ccc' }}>
                        <div className="flex items-center">
                            <Tag className="h-5 w-5 text-gray-400 mr-2" />
                            <span className="font-semibold text-gray-800">{cat.nombre}</span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => openModal(cat)} className="text-blue-500 hover:text-blue-700">
                                <Edit className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {categorias.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No hay categorías registradas.
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-900">
                                {currentCat.id ? 'Editar Categoría' : 'Nueva Categoría'}
                            </h2>
                            <button onClick={() => setShowModal(false)}>
                                <X className="h-6 w-6 text-gray-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                                <input
                                    required
                                    type="text"
                                    value={currentCat.nombre || ''}
                                    onChange={e => setCurrentCat({ ...currentCat, nombre: e.target.value })}
                                    className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Color (Hex)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        value={currentCat.color || '#3B82F6'}
                                        onChange={e => setCurrentCat({ ...currentCat, color: e.target.value })}
                                        className="h-10 w-10 p-1 rounded border border-gray-300"
                                    />
                                    <input
                                        type="text"
                                        value={currentCat.color || ''}
                                        onChange={e => setCurrentCat({ ...currentCat, color: e.target.value })}
                                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                Guardar
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
