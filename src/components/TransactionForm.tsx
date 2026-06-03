import React, { useState, useEffect } from 'react';
import { Plus, X, Sparkles, Check } from 'lucide-react';
import { Transaction, TransactionType } from '../types';

interface TransactionFormProps {
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
  currencySymbol: string;
}

const TRANSACTION_TYPES: TransactionType[] = [
  'Withdrawal',
  'Deposit',
  'Transfer',
  'Airtime',
  'Data',
  'Bill Payment'
];

export default function TransactionForm({ onAddTransaction, onClose, currencySymbol }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('Withdrawal');
  const [amount, setAmount] = useState<string>('');
  const [charge, setCharge] = useState<string>('');
  const [commission, setCommission] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [usePresets, setUsePresets] = useState<boolean>(true);

  // Automatically calculate POS charges & commissions based on amounts
  useEffect(() => {
    if (!usePresets || !amount || isNaN(Number(amount))) return;
    const numAmount = Number(amount);

    let calculatedCharge = 0;
    let calculatedCommission = 0;

    switch (type) {
      case 'Withdrawal':
        // Typical agent withdrawal setup: N100 charge per N10,000 withdrawn
        calculatedCharge = Math.max(100, Math.ceil(numAmount / 10000) * 100);
        // Bank gives 15% of the charge back to POS agent, or a base commission of N20
        calculatedCommission = Math.round(calculatedCharge * 0.15);
        break;
      case 'Deposit':
        // N100-N200 flat fee for deposits, commission is standard N10-N50
        calculatedCharge = numAmount > 10000 ? 200 : 100;
        calculatedCommission = Math.round(calculatedCharge * 0.20);
        break;
      case 'Transfer':
        // Similar to deposits
        calculatedCharge = numAmount > 20000 ? 300 : 150;
        calculatedCommission = Math.round(calculatedCharge * 0.15);
        break;
      case 'Airtime':
        // Often no charge collected directly from customers for airtime, but commission is made (e.g. 3%)
        calculatedCharge = 0;
        calculatedCommission = Math.round(numAmount * 0.03); // 3% commissions
        break;
      case 'Data':
        // Data usually has a N50 charge or direct commission of 3%
        calculatedCharge = 50;
        calculatedCommission = Math.round(numAmount * 0.03);
        break;
      case 'Bill Payment':
        // Utilities have standard N100, N200 charges, N50 commissions
        calculatedCharge = 200;
        calculatedCommission = 50;
        break;
      default:
        break;
    }

    setCharge(calculatedCharge.toString());
    setCommission(calculatedCommission.toString());
  }, [amount, type, usePresets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    onAddTransaction({
      date: new Date().toISOString(),
      type,
      amount: numAmount,
      charge: Number(charge) || 0,
      commission: Number(commission) || 0,
      customerName: customerName.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-xl w-full max-w-lg shadow-xl overflow-hidden border border-emerald-100 dark:border-slate-800">
        
        {/* Header */}
        <div className="px-6 py-5 bg-emerald-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-white/10">
              <Plus className="w-5 h-5 text-white" />
            </span>
            <h2 className="text-base font-bold font-display">New POS Transaction</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-all text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Quick Preset Selector Badge */}
          <div className="flex items-center justify-between pb-2 border-b border-emerald-50 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Formula Auto-Calculator
            </span>
            <button
              type="button"
              onClick={() => setUsePresets(!usePresets)}
              className={`text-xs px-3 py-1 rounded-full font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                usePresets 
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {usePresets ? 'Active Presets' : 'Manual Calculation'}
            </button>
          </div>

          {/* Transaction Type Buttons */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
              Transaction Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TRANSACTION_TYPES.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 px-1 rounded-xl text-xs font-semibold transition-all text-center cursor-pointer capitalize ${
                    type === t
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 border border-slate-200/50 dark:bg-slate-850 dark:border-slate-705 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Transaction Amount ({currencySymbol})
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
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white font-bold placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-505"
                />
              </div>
            </div>

            {/* Customer Name */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Customer Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Joy Okafor"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-505"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Charge collected */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Charge Collected ({currencySymbol})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  placeholder="0"
                  value={charge}
                  disabled={usePresets}
                  onChange={(e) => setCharge(e.target.value)}
                  className={`w-full pl-8 pr-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-505 ${
                    usePresets ? 'bg-slate-50 dark:bg-slate-850 text-slate-400 cursor-not-allowed border-dashed' : 'text-slate-850'
                  }`}
                />
              </div>
              {usePresets && (
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                  * Calculated dynamically per model rules
                </p>
              )}
            </div>

            {/* Commission earned */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Commission Received ({currencySymbol})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  placeholder="0"
                  value={commission}
                  disabled={usePresets}
                  onChange={(e) => setCommission(e.target.value)}
                  className={`w-full pl-8 pr-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-505 ${
                    usePresets ? 'bg-slate-50 dark:bg-slate-850 text-slate-400 cursor-not-allowed border-dashed' : 'text-slate-850'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Add Notes / Reference / Terminal Log
            </label>
            <textarea
              rows={2}
              placeholder="Withdrawal with access card, reference number, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-505"
            />
          </div>

          {/* Action buttons */}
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
              Add Record
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
