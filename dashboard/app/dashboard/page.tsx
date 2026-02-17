'use client';

import {
    DollarSign,
    Package,
    ShoppingCart,
    Users
} from 'lucide-react';

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-800">Resumen General</h1>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Ventas del Día"
                    value="$0.00"
                    icon={DollarSign}
                    color="text-green-600"
                    bgColor="bg-green-100"
                />
                <StatCard
                    title="Pedidos"
                    value="0"
                    icon={ShoppingCart}
                    color="text-blue-600"
                    bgColor="bg-blue-100"
                />
                <StatCard
                    title="Productos"
                    value="0"
                    icon={Package}
                    color="text-orange-600"
                    bgColor="bg-orange-100"
                />
                <StatCard
                    title="Clientes"
                    value="0"
                    icon={Users}
                    color="text-purple-600"
                    bgColor="bg-purple-100"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Placeholder for Recent Sales */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Ventas Recientes</h2>
                    <div className="text-center py-8 text-gray-500">
                        No hay ventas registradas hoy.
                    </div>
                </div>

                {/* Placeholder for Low Stock */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Alertas de Stock</h2>
                    <div className="text-center py-8 text-gray-500">
                        El inventario está en buen estado.
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, bgColor }: any) {
    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center">
            <div className={`p-3 rounded-full ${bgColor} ${color} mr-4`}>
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
        </div>
    );
}
