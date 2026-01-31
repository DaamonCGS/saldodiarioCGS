import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, ArrowUpRight, ArrowDownLeft, Trash2 } from 'lucide-react';

interface Transaction {
    id: string;
    amount: number;
    description: string;
    date: string;
    type: 'income' | 'expense';
    categories: {
        name: string;
        color: string;
    };
}

export default function TransactionList() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('transactions')
            .select('*, categories(name, color)')
            .order('date', { ascending: false });

        if (!error && data) {
            setTransactions(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchTransactions();

        // Subscribe to changes
        const channel = supabase
            .channel('transactions_db_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, fetchTransactions)
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Você tem certeza que deseja excluir esta transação?')) return;

        const { error } = await supabase.from('transactions').delete().eq('id', id);
        if (error) {
            alert('Erro ao excluir transação');
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-emerald-500" /></div>;
    if (transactions.length === 0) return <div className="text-center p-8 text-gray-500">Nenhuma transação encontrada.</div>;

    return (
        <div className="space-y-4">
            {transactions.map((t) => (
                <div key={t.id} className="group relative flex items-center justify-between rounded-xl bg-[#2a2a2a] p-4 border border-white/5 hover:border-white/10 transition-all">
                    <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-full ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                            {t.type === 'income' ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                        </div>
                        <div>
                            <p className="font-medium text-white">{t.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</span>
                                {t.categories && (
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                                        {t.categories.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className={`font-bold ${t.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                            {t.type === 'income' ? '+' : '-'}${Math.abs(t.amount).toFixed(2)}
                        </span>
                        <button
                            onClick={() => handleDelete(t.id)}
                            className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-400 transition-all"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
