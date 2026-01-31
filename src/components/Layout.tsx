import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { LayoutDashboard, Receipt, Tag, LogOut, Menu, X, Plus } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface LayoutProps {
    children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const navItems = [
        { label: 'Visão Geral', icon: LayoutDashboard, path: '/dashboard' },
        { label: 'Transações', icon: Receipt, path: '/transactions' },
        { label: 'Categorias', icon: Tag, path: '/categories' },
    ];

    return (
        <div className="flex h-screen bg-[#121212] text-gray-100 overflow-hidden font-sans">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/60 lg:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-72 transform bg-[#1e1e1e] shadow-2xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 border-r border-white/5 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center justify-between px-8 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from- emerald-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                            F
                        </div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent tracking-wide">
                            FinanceCtrl
                        </h1>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-2 px-4 py-8">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setSidebarOpen(false)}
                                className={`group flex items-center px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-300 ${isActive
                                        ? 'bg-gradient-to-r from-emerald-600/20 to-emerald-600/5 text-emerald-400 border border-emerald-500/10 shadow-lg shadow-emerald-900/10'
                                        : 'text-gray-400 hover:bg-white/5 hover:text-white hover:translate-x-1'
                                    }`}
                            >
                                <Icon className={`mr-4 h-5 w-5 flex-shrink-0 transition-colors ${isActive ? 'text-emerald-400' : 'text-gray-500 group-hover:text-emerald-400'}`} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Actions */}
                <div className="p-6 border-t border-white/5 space-y-4 bg-[#1a1a1a]/50">
                    <button className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-3.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 hover:-translate-y-0.5 active:translate-y-0">
                        <Plus className="h-5 w-5" />
                        Nova Transação
                    </button>

                    <button
                        onClick={handleSignOut}
                        className="flex w-full items-center justify-center px-4 py-3 text-sm font-medium text-gray-400 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sair
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-hidden bg-[#121212]">
                {/* Top Header (Mobile) */}
                <header className="flex h-16 items-center justify-between border-b border-white/5 bg-[#1e1e1e]/80 backdrop-blur-md px-4 lg:hidden sticky top-0 z-10">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <span className="font-semibold text-lg text-white">
                        {navItems.find(i => i.path === location.pathname)?.label || 'Visão Geral'}
                    </span>
                    <div className="w-10" /> {/* Spacer */}
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    <div className="mx-auto max-w-6xl w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
