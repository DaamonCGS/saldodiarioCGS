import { useState, useMemo } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    startOfWeek,
    endOfWeek
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Transaction {
    date: string;
    amount: number;
    type: 'income' | 'expense';
}

interface CalendarWidgetProps {
    transactions: Transaction[];
}

export default function CalendarWidget({ transactions }: CalendarWidgetProps) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const days = useMemo(() => {
        const start = startOfWeek(startOfMonth(currentDate));
        const end = endOfWeek(endOfMonth(currentDate));
        return eachDayOfInterval({ start, end });
    }, [currentDate]);

    const getDayStats = (day: Date) => {
        // Parse transaction date string YYYY-MM-DD correctly, considering timezone offset to avoid "day before" bug
        // A simple way is to compare date strings directly since both are standard format
        const dayString = format(day, 'yyyy-MM-dd');

        const dayTransactions = transactions.filter(t => t.date === dayString);

        if (dayTransactions.length === 0) return null;

        const income = dayTransactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + Number(t.amount), 0);

        const expense = dayTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);

        return { income, expense, balance: income - expense };
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    return (
        <div className="rounded-xl bg-[#2a2a2a] shadow-lg border border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-[#2a2a2a]">
                <h2 className="text-lg font-semibold text-white capitalize">
                    {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
                </h2>
                <div className="flex gap-1">
                    <button onClick={prevMonth} className="p-1 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors">
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button onClick={nextMonth} className="p-1 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors">
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="p-4">
                {/* Week Header */}
                <div className="grid grid-cols-7 mb-2">
                    {weekDays.map(day => (
                        <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                    {days.map((day, idx) => {
                        const stats = getDayStats(day);
                        const isCurrentMonth = isSameMonth(day, currentDate);
                        const isToday = isSameDay(day, new Date());

                        return (
                            <div
                                key={idx}
                                className={`
                  relative min-h-[60px] md:min-h-[80px] p-1 rounded-lg border flex flex-col items-center justify-start gap-1 transition-all
                  ${!isCurrentMonth ? 'opacity-30 border-transparent' : 'border-white/5 bg-white/[0.02]'}
                  ${isToday ? 'ring-1 ring-emerald-500 bg-emerald-500/10' : ''}
                `}
                            >
                                <span className={`text-xs font-medium ${isToday ? 'text-emerald-400' : 'text-gray-400'}`}>
                                    {format(day, 'd')}
                                </span>

                                {stats && (
                                    <div className="flex flex-col gap-0.5 items-center w-full">
                                        {stats.income > 0 && (
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 md:hidden" />
                                        )}
                                        {stats.expense > 0 && (
                                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 md:hidden" />
                                        )}

                                        {/* Desktop View */}
                                        {stats.income > 0 && (
                                            <span className="hidden md:block text-[10px] text-emerald-400 leading-none">
                                                +{stats.income.toFixed(0)}
                                            </span>
                                        )}
                                        {stats.expense > 0 && (
                                            <span className="hidden md:block text-[10px] text-red-400 leading-none">
                                                -{stats.expense.toFixed(0)}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
