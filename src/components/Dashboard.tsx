import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Plus } from 'lucide-react';
import Layout from './Layout';
import TransactionList from './TransactionList';
import TransactionForm from './TransactionForm';
import CalendarWidget from './CalendarWidget';

export default function Dashboard() {
    const [showForm, setShowForm] = useState(false);
    const [stats, setStats] = useState({
        balance: 0,
        income: 0,
        expenses: 0
    });
    const [transactions, setTransactions] = useState<any[]>([]);

    const fetchStats = useCallback(async () => {
        const { data: transactions } = await supabase
            .from('transactions')
            .select('amount, type, date');

        if (transactions) {
            const income = transactions
                .filter(t => t.type === 'income')
                .reduce((acc, t) => acc + Number(t.amount), 0);

            const expenses = transactions
                .filter(t => t.type === 'expense')
                .reduce((acc, t) => acc + Number(t.amount), 0);

            setStats({
                balance: income - expenses,
                income,
                expenses
            });
            setTransactions(transactions);
        }
    }, []);

    useEffect(() => {
        fetchStats();

        const channel = supabase
            .channel('dashboard_stats')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, fetchStats)
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [fetchStats]);

    const statCards = [
        { label: 'Saldo Total', amount: stats.balance, icon: Wallet, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        { label: 'Receitas', amount: stats.income, icon: ArrowUpCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
        { label: 'Despesas', amount: stats.expenses, icon: ArrowDownCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
    ];

    return (
        <Layout>
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Visão Geral</h1>
                        <p className="text-gray-400 mt-1">Bem-vindo de volta, aqui está o resumo das suas finanças.</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-emerald-900/20 hover:-translate-y-0.5 hover:shadow-emerald-900/30"
                    >
                        <Plus className="h-5 w-5" />
                        Nova Transação
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {statCards.map((stat) => (
                        <div key={stat.label} className="rounded-2xl bg-[#1e1e1e] p-6 shadow-xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all hover:-translate-y-1">
                            <div className="flex items-center justify-between z-10 relative">
                                <div>
                                    <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                                    <p className="mt-2 text-3xl font-bold text-white tracking-tight">
                                        R$ {Math.abs(stat.amount).toFixed(2)}
                                    </p>
                                </div>
                                <div className={`p-4 rounded-xl ${stat.bg} ${stat.color}`}>
                                    <stat.icon className="h-6 w-6" />
                                </div>
                            </div>
                            <div className={`absolute top-0 right-0 p-16 opacity-5 blur-2xl rounded-full ${stat.color.replace('text-', 'bg-')} -mr-8 -mt-8 pointer-events-none`} />
                        </div>
                    ))}
                </div>

                {/* Calendar and Transactions Grid */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Calendar Widget (Takes 2 columns) */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xl font-bold text-white">Calendário Mensal</h2>
                        <CalendarWidget transactions={transactions} />
                    </div>

                    {/* Recent Transactions (Takes 1 column) */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">Transações Recentes</h2>
                        </div>
                        <div className="rounded-2xl bg-[#1e1e1e] shadow-xl border border-white/5 overflow-hidden min-h-[400px]">
                            <div className="p-4 h-full overflow-y-auto max-h-[500px] scrollbar-thin scrollbar-thumb-white/10">
                                <TransactionList />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showForm && (
                <TransactionForm
                    onClose={() => setShowForm(false)}
                    onSuccess={fetchStats}
                />
            )}
        </Layout>
    );
}
