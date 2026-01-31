import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Layout from './Layout';
import CategoryForm from './CategoryForm';
import { Plus, Trash2, Tag } from 'lucide-react';

interface Category {
    id: string;
    name: string;
    type: 'income' | 'expense';
    color: string;
}

export default function Categories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const fetchCategories = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            setCategories(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;

        // Check if used in transactions (optional but good practice, though we didn't add count yet)
        // For MVP just delete
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) {
            alert('Erro ao excluir categoria. Ela pode estar sendo usada em transações.');
        } else {
            fetchCategories();
        }
    };

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Categorias</h1>
                        <p className="text-gray-400">Gerencie suas categorias de receitas e despesas.</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        Nova Categoria
                    </button>
                </div>

                {loading ? (
                    <div className="text-gray-500">Carregando...</div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.length === 0 && (
                            <div className="col-span-full text-center py-12 text-gray-500 bg-[#2a2a2a] rounded-xl border border-white/5">
                                <Tag className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                <p>Nenhuma categoria encontrada.</p>
                                <button onClick={() => setShowForm(true)} className="mt-2 text-emerald-400 hover:underline">Criar a primeira</button>
                            </div>
                        )}
                        {categories.map((cat) => (
                            <div key={cat.id} className="group flex items-center justify-between p-4 rounded-xl bg-[#2a2a2a] border border-white/5 hover:border-white/10 transition-all">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="h-4 w-4 rounded-full shadow-lg shadow-black/50"
                                        style={{ backgroundColor: cat.color }}
                                    />
                                    <div>
                                        <h3 className="font-medium text-white">{cat.name}</h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${cat.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                            {cat.type === 'income' ? 'Receita' : 'Despesa'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(cat.id)}
                                    className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showForm && (
                <CategoryForm
                    onClose={() => setShowForm(false)}
                    onSuccess={fetchCategories}
                />
            )}
        </Layout>
    );
}
