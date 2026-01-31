import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, Loader2, Tag, Check } from 'lucide-react';

interface CategoryFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function CategoryForm({ onClose, onSuccess }: CategoryFormProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'expense' as 'income' | 'expense',
        color: '#10b981', // Default emerald-500
    });

    const colors = [
        '#ef4444', // red
        '#f97316', // orange
        '#eab308', // yellow
        '#10b981', // emerald
        '#06b6d4', // cyan
        '#3b82f6', // blue
        '#8b5cf6', // violet
        '#d946ef', // fuchsia
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user found');

            const { error } = await supabase.from('categories').insert({
                user_id: user.id,
                name: formData.name,
                type: formData.type,
                color: formData.color,
            });

            if (error) throw error;
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error saving category:', error);
            alert('Erro ao salvar categoria');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#2a2a2a] p-6 shadow-xl border border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Nova Categoria</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type Toggle */}
                    <div className="flex p-1 bg-[#1a1a1a] rounded-lg mb-6">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'income' })}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${formData.type === 'income'
                                    ? 'bg-emerald-500/10 text-emerald-400 shadow-sm'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Receita
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'expense' })}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${formData.type === 'expense'
                                    ? 'bg-red-500/10 text-red-400 shadow-sm'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Despesa
                        </button>
                    </div>

                    {/* Name */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-gray-400">Nome da Categoria</label>
                        <div className="relative group">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-white">
                                <Tag className="h-4 w-4" />
                            </div>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="block w-full rounded-lg border border-white/10 bg-[#1a1a1a] py-2.5 pl-9 pr-3 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:text-sm"
                                placeholder="Ex: Alimentação"
                            />
                        </div>
                    </div>

                    {/* Color Picker */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-400">Cor</label>
                        <div className="flex gap-3 flex-wrap">
                            {colors.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, color })}
                                    className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${formData.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#2a2a2a]' : ''
                                        }`}
                                    style={{ backgroundColor: color }}
                                >
                                    {formData.color === color && <Check className="h-4 w-4 text-white" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full flex justify-center py-2.5 px-4 rounded-lg text-sm font-medium text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-6 ${formData.type === 'income'
                                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20'
                                : 'bg-red-600 hover:bg-red-500 shadow-red-900/20'
                            }`}
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Criar Categoria'}
                    </button>
                </form>
            </div>
        </div>
    );
}
