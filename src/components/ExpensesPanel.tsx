import React, { useState, useMemo } from 'react';
import { Search, Filter, Trash2, Calendar, Receipt, AlertCircle } from 'lucide-react';
import { Expense, ExpenseCategory } from '../types';

interface ExpensesPanelProps {
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
  currencySymbol: string;
}

const CATEGORIES: Array<ExpenseCategory | 'all'> = [
  'all',
  'Electricity',
  'Rent',
  'Staff Salary',
  'Network Charges',
  'Cash Transportation',
  'Other Expenses'
];

export default function ExpensesPanel({ expenses, onDeleteExpense, currencySymbol }: ExpensesPanelProps) {
  const [search, setSearch] = useState<string>('');
  const [selectedCat, setSelectedCat] = useState<ExpenseCategory | 'all'>('all');

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = 
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.category.toLowerCase().includes(search.toLowerCase()) ||
        e.amount.toString().includes(search);

      const matchesCat = selectedCat === 'all' || e.category === selectedCat;

      return matchesSearch && matchesCat;
    });
  }, [expenses, search, selectedCat]);

  const totalExpenseFiltered = useMemo(() => {
    return filtered.reduce((sum, e) => sum + e.amount, 0);
  }, [filtered]);

  return (
    <div className="space-y-6">
      
      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-emerald-100 dark:border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search expense, description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-550"
          />
        </div>

        {/* Categories row - Swipeable scroll on mobile, flex grid on desktop */}
        <div className="flex overflow-x-auto w-full md:w-auto md:flex-wrap items-center gap-1.5 justify-start md:justify-end pb-2 md:pb-0 scrollbar-none snap-x shrink-0">
          {CATEGORIES.map(cat => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-[11px] md:text-xs font-semibold capitalize transition-all cursor-pointer whitespace-nowrap snap-align-none select-none shrink-0 ${
                selectedCat === cat
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-emerald-50/40 border border-emerald-100/50 dark:bg-slate-800 dark:border-slate-705 text-emerald-850 dark:text-slate-300 hover:bg-emerald-50/70'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of aggregated filtered expenses card and directory table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-800/80 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-emerald-50 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900 flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white uppercase tracking-wider font-display">
            Category Expenses Log
          </h3>
          <span className="text-xs font-bold bg-rose-55/65 text-rose-600 dark:bg-rose-955/20 dark:text-rose-400 px-3 py-1 rounded-full border border-rose-100/80 dark:border-rose-950/20 whitespace-nowrap">
            Total Charged: {currencySymbol}{totalExpenseFiltered.toLocaleString()}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <AlertCircle className="w-12 h-12 stroke-1 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold">No operational expenses logged under this category filter.</p>
          </div>
        ) : (
          <div>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-emerald-50 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px] tracking-wider bg-slate-50/30 dark:bg-slate-900">
                    <th className="py-3 px-5">Date & Time</th>
                    <th className="py-3 px-5">Category</th>
                    <th className="py-3 px-5">Description</th>
                    <th className="py-3 px-5 text-right">Amount Outflow</th>
                    <th className="py-3 px-5 text-right font-display">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50 dark:divide-slate-800">
                  {filtered.map(exp => (
                    <tr key={exp.id} className="hover:bg-emerald-50/10 dark:hover:bg-slate-850 transition-colors font-medium">
                      <td className="py-4 px-5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        <span>{new Date(exp.date).toLocaleDateString()}</span>
                        <span className="block text-[10px] text-slate-450">{new Date(exp.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-700 dark:text-slate-300 max-w-sm">
                        {exp.description}
                      </td>
                      <td className="py-4 px-5 text-right font-black text-rose-600 whitespace-nowrap">
                        -{currencySymbol}{exp.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            if (confirm(`Do you wish to delete expense of ${currencySymbol}${exp.amount}?`)) {
                              onDeleteExpense(exp.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-red-655 dark:hover:bg-rose-955/25 rounded-lg transition-all cursor-pointer"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Interactive Cards View */}
            <div className="md:hidden divide-y divide-emerald-50/70 dark:divide-slate-800/80">
              {filtered.map(exp => (
                <div key={exp.id} className="p-4 space-y-3 hover:bg-emerald-50/5 dark:hover:bg-slate-850/40 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400">
                          {exp.category}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                          {new Date(exp.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-850 dark:text-slate-205 leading-normal">
                        {exp.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-rose-600 dark:text-rose-400">
                        -{currencySymbol}{exp.amount.toLocaleString()}
                      </span>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5 font-semibold">
                        {new Date(exp.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      ID: {exp.id.slice(0, 6)}
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Do you wish to delete expense of ${currencySymbol}${exp.amount}?`)) {
                          onDeleteExpense(exp.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rose-100 hover:bg-rose-50 dark:border-rose-950/30 text-rose-600 hover:text-rose-700 dark:hover:bg-rose-950/20 rounded-md text-[10px] font-bold transition-all cursor-pointer"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
