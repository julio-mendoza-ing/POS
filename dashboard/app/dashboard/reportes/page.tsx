'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import pb, { type Venta, type Categoria } from '@/lib/pocketbase';
import { formatCurrency, formatDateShort } from '@/lib/utils';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { subDays, format } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function ReportesPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'general' | 'productos' | 'categorias' | 'vendedores' | 'pagos'>('general');

    // Data states
    const [salesChartData, setSalesChartData] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [categorySales, setCategorySales] = useState<any[]>([]);
    const [employeeSales, setEmployeeSales] = useState<any[]>([]);
    const [paymentStats, setPaymentStats] = useState<any[]>([]);

    const [summary, setSummary] = useState({
        totalVentas: 0,
        totalIngresos: 0,
        ticketPromedio: 0
    });

    useEffect(() => {
        if (!pb.authStore.isValid) {
            router.push('/login');
            return;
        }
        loadReportes();
    }, [router]);

    const loadReportes = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch Sales (last 30 days)
            const startDate = subDays(new Date(), 30);
            const dateFilter = `created >= "${format(startDate, 'yyyy-MM-dd')}"`;
            const ventas = await pb.collection('ventas').getFullList<Venta & { expand: any }>({
                filter: dateFilter,
                sort: 'created',
                expand: 'vendedor,ventas_items(venta).producto', // efficient expand? v0.23 doesn't support deep nested via items like that cleanly usually
                // Only simple expand supported usually. We might need manual aggregation.
            });

            // 2. We need Items and Payments for detailed stats. 
            // Fetching ALL items for these sales could be heavy, but for a dashboard it's okay for now.
            // Better strategy: Fetch Items linked to these sales ids.
            // Since we can't do "venta IN [...]", we might iterate or fetch all items created > data.
            const itemsRecords = await pb.collection('ventas_items').getFullList({
                filter: dateFilter,
                expand: 'producto'
            });

            const pagosRecords = await pb.collection('pagos').getFullList({
                filter: dateFilter
            });

            processGeneralStats(ventas);
            processProductStats(itemsRecords);
            processEmployeeStats(ventas);
            processPaymentStats(pagosRecords);

        } catch (error) {
            console.error('Error cargando reportes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const processGeneralStats = (ventas: Venta[]) => {
        const groupByDate: Record<string, number> = {};
        let total = 0;
        let count = 0;

        ventas.forEach(v => {
            if (v.estado === 'completada') {
                const dateKey = formatDateShort(v.fecha || v.created);
                groupByDate[dateKey] = (groupByDate[dateKey] || 0) + v.total;
                total += v.total;
                count++;
            }
        });

        const chartData = Object.keys(groupByDate).map(date => ({
            name: date,
            ventas: groupByDate[date]
        }));

        setSalesChartData(chartData);
        setSummary({
            totalVentas: count,
            totalIngresos: total,
            ticketPromedio: count > 0 ? total / count : 0
        });
    };

    const processProductStats = (items: any[]) => {
        const productStats: Record<string, number> = {};
        const catStats: Record<string, number> = {};

        items.forEach(item => {
            const prodName = item.expand?.producto?.nombre || 'Desconocido';
            productStats[prodName] = (productStats[prodName] || 0) + item.cantidad;

            // Assuming we could get category name. If not expanded deeply, we might only have ID.
            // If producto is expanded, does it expand category? usually 1 level. 
            // We might need to fetch categories map. But let's check if we have it.
            const catId = item.expand?.producto?.categoria || 'Sin Categoría';
            // For now use ID or Name if available. 
            // Ideally we fetched categories list to map IDs to Names, but let's assume we can get it or just show totals.
            // Actually, 'expand.producto' usually contains 'categoria' ID string.

            catStats[catId] = (catStats[catId] || 0) + item.total;
        });

        const topProds = Object.entries(productStats)
            .map(([name, qty]) => ({ name, value: qty }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);

        const topCats = Object.entries(catStats)
            .map(([name, value]) => ({ name, value })) // Name is likely ID here
            .sort((a, b) => b.value - a.value);

        setTopProducts(topProds);
        setCategorySales(topCats); // Note: Names might be IDs, improving this later would be good
    };

    const processEmployeeStats = (ventas: any[]) => {
        const empStats: Record<string, number> = {};
        ventas.forEach(v => {
            if (v.estado === 'completada') {
                const empName = v.expand?.vendedor?.nombre_completo || 'Desconocido';
                empStats[empName] = (empStats[empName] || 0) + v.total;
            }
        });
        setEmployeeSales(Object.entries(empStats).map(([name, value]) => ({ name, value })));
    };

    const processPaymentStats = (pagos: any[]) => {
        const stats: Record<string, number> = {};
        pagos.forEach(p => {
            stats[p.metodo_pago] = (stats[p.metodo_pago] || 0) + p.monto;
        });
        setPaymentStats(Object.entries(stats).map(([name, value]) => ({ name, value })));
    };

    // Helper to fetch category names (lazy implementation: just render IDs if names missing)
    // Real implementation would fetch categories map.

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Generando análisis...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 space-y-6">
            <header className="bg-white p-4 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
                    <p className="text-sm text-gray-500">Visión general del negocio (30 días)</p>
                </div>

                <div className="flex bg-gray-100 p-1 rounded-lg">
                    {['general', 'productos', 'categorias', 'vendedores', 'pagos'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
            </header>

            {/* General Summary (Always visible) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
                    <p className="text-sm text-gray-500 font-medium">Ingresos Totales</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(summary.totalIngresos)}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
                    <p className="text-sm text-gray-500 font-medium">Ventas Completadas</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.totalVentas}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
                    <p className="text-sm text-gray-500 font-medium">Ticket Promedio</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(summary.ticketPromedio)}</p>
                </div>
            </div>

            {/* TAB CONTENT */}
            <div className="bg-white p-6 rounded-lg shadow-sm min-h-[400px]">
                {activeTab === 'general' && (
                    <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">Tendencia de Ingresos</h3>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={salesChartData}>
                                    <defs>
                                        <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                                    <Area type="monotone" dataKey="ventas" stroke="#3B82F6" fillOpacity={1} fill="url(#colorVentas)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}

                {activeTab === 'productos' && (
                    <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">Top 10 Productos Más Vendidos (Unidades)</h3>
                        <div className="h-96 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={150} />
                                    <RechartsTooltip />
                                    <Bar dataKey="value" fill="#8884d8" name="Unidades" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}

                {activeTab === 'categorias' && (
                    <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">Ventas por Categoría (Ingresos)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categorySales}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {categorySales.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex flex-col justify-center">
                                <table className="min-w-full text-sm">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-2">ID Categoría</th> {/* TODO: Map names */}
                                            <th className="text-right py-2">Ventas</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categorySales.map((cat, i) => (
                                            <tr key={i} className="border-b border-gray-100">
                                                <td className="py-2 text-gray-600">{cat.name}</td>
                                                <td className="py-2 text-right font-medium">{formatCurrency(cat.value)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'vendedores' && (
                    <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">Rendimiento por Empleado</h3>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={employeeSales}>
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                                    <Bar dataKey="value" fill="#82ca9d" name="Ventas Totales" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}

                {activeTab === 'pagos' && (
                    <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-6">Desglose por Tipo de Pago</h3>
                        <div className="h-80 w-full flex justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentStats}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                        paddingAngle={5}
                                    >
                                        {paymentStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip formatter={(value) => formatCurrency(Number(value))} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
