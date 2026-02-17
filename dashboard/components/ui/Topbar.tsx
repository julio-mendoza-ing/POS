'use client';

import { Bell, Search, User } from 'lucide-react';
import pb from '@/lib/pocketbase';
import { useRouter } from 'next/navigation';

export default function Topbar() {
    const router = useRouter();
    const userName = pb.authStore.model?.email || 'Usuario';

    const handleLogout = () => {
        pb.authStore.clear();
        router.push('/login');
    };

    return (
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200">

            {/* Search Bar - Placeholder for future */}
            <div className="flex items-center max-w-md w-full">
                <div className="relative w-full">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="h-4 w-4 text-gray-400" />
                    </span>
                    <input
                        type="text"
                        className="w-full py-2 pl-10 pr-4 text-sm bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        placeholder="Buscar..."
                    />
                </div>
            </div>

            <div className="flex items-center space-x-4">
                <button className="p-2 text-gray-400 hover:text-gray-600 relative">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <User className="h-5 w-5" />
                    </div>
                    <div className="hidden md:block text-sm">
                        <p className="font-medium text-gray-700">{userName}</p>
                        <p className="text-xs text-gray-500">Admin</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
