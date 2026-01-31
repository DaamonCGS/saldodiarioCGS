import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { X, Loader2, Calendar, DollarSign, Tag, FileText } from 'lucide-react';

interface Category {
    id: string;
    name: string;
    type: 'income' | 'expense';
    color: string;
}

interface TransactionFormProps {
    onClose: () => void;
    onSuccess: () => void;
    initialType?: 'income' | 'expense';
}

export default function TransactionForm({ onClose, onSuccess, initialType = 'expense' }: TransactionFormProps) {
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState({
        amount: '',
        description: '',
        category_id: '',
        date: new Date().toISOString().split('T')[0],
        type: initialType,
    });

    useEffect(() => {
        const fetchCategories = async () => {
            const { data } = await supabase
                .from('categories')
                .select('*')
                .eq('type', formData.type);

            if (data) setCategories(data);
        };
        fetchCategories();
    }, [formData.type]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user found');

            const { error } = await supabase.from('transactions').insert({
                user_id: user.id,
                amount: parseFloat(formData.amount),
                description: formData.description,
                category_id: formData.category_id,
                date: formData.date,
                type: formData.type,
            });

            if (error) throw error;
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error saving transaction:', error);
            alert('Failed to save transaction');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#2a2a2a] p-6 shadow-xl border border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Nova Transação</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type Toggle */}
                    <div className="flex p-1 bg-[#1a1a1a] rounded-lg mb-6">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'income', category_id: '' })}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${formData.type === 'income'
                                ? 'bg-emerald-500/10 text-emerald-400 shadow-sm'
                                : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Receita
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'expense', category_id: '' })}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${formData.type === 'expense'
                                ? 'bg-red-500/10 text-red-400 shadow-sm'
                                : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Despesa
                        </button>
                    </div>

                    {/* Amount */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-gray-400">Valor</label>
                        <div className="relative group">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-white">
                                <DollarSign className="h-4 w-4" />
                            </div>
                            <input
                                type="number"
                                step="0.01"
                                required
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="block w-full rounded-lg border border-white/10 bg-[#1a1a1a] py-2.5 pl-9 pr-3 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-gray-400">Descrição</label>
                        <div className="relative group">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-white">
                                <FileText className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="block w-full rounded-lg border border-white/10 bg-[#1a1a1a] py-2.5 pl-9 pr-3 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm"
                                placeholder="Ex: Supermercado"
                            />
                        </div>
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-gray-400">Categoria</label>
                        <div className="relative group">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-white">
                                <Tag className="h-4 w-4" />
                            </div>
                            <select
                                required
                                value={formData.category_id}
                                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                className="block w-full appearance-none rounded-lg border border-white/10 bg-[#1a1a1a] py-2.5 pl-9 pr-8 text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm"
                            >
                                <option value="">Selecione uma categoria</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {categories.length === 0 && (
                            <p className="text-xs text-yellow-500 mt-1">
                                Nenhuma categoria encontrada. Você precisa criar algumas primeiro.
                            </p>
                        )}
                    </div>

                    {/* Date */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-gray-400">Data</label>
                        <div className="relative group">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-white">
                                <Calendar className="h-4 w-4" />
                            </div>
                            <input
                                type="date"
                                required
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="block w-full rounded-lg border border-white/10 bg-[#1a1a1a] py-2.5 pl-9 pr-3 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full flex justify-center py-2.5 px-4 rounded-lg text-sm font-medium text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] ${formData.type === 'income'
                            ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20'
                            : 'bg-red-600 hover:bg-red-500 shadow-red-900/20'
                            }`}
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Salvar Transação'}
                    </button>
                </form>
            </div>
        </div>
    );
}
