import React, { useState } from 'react';
import { X, Receipt } from 'lucide-react';
import { Expense, ExpenseCategory } from '../types';

interface ExpenseFormProps {
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onClose: () => void;
  currencySymbol: string;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Electricity',
  'Rent',
  'Staff Salary',
  'Network Charges',
  'Cash Transportation',
  'Other Expenses',
];

export default function ExpenseForm({ onAddExpense, onClose, currencySymbol }: ExpenseFormProps) {
  const [category, setCategory] = useState<ExpenseCategory>('Network Charges');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid expense amount.');
      return;
    }
    if (!description.trim()) {
      alert('Please provide a brief description.');
      return;
    }

    onAddExpense({
      date: new Date().toISOString(),
      category,
      amount: numAmount,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-xl w-full max-w-md shadow-xl overflow-hidden border border-emerald-100 dark:border-slate-800">
        
        {/* Header */}
        <div className="px-6 py-5 bg-emerald-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-white/10">
              <Receipt className="w-5 h-5 text-white" />
            </span>
            <h2 className="text-base font-bold font-display">Log POS Expense</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-all text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Expense Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category Dropdown */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Expense Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full px-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-550"
            >
              {EXPENSE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Expense Amount ({currencySymbol})
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-700 dark:text-slate-200 font-bold">
                {currencySymbol}
              </span>
              <input
                type="number"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white font-bold placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-555"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Purpose / Description
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Purchased cash handling security envelope..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-555"
            />
          </div>

          {/* Buttons */}
          <div className="pt-4 border-t border-emerald-50 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg hover:bg-slate-100 text-slate-550 font-bold text-xs transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              Log Expense
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
