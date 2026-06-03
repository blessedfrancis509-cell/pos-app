import React, { useState } from 'react';
import { Search, Filter, Trash2, Calendar, FileText, Smartphone, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Transaction, TransactionType } from '../types';

interface TransactionsPanelProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  currencySymbol: string;
}

const TYPES: Array<TransactionType | 'all'> = ['all', 'Withdrawal', 'Deposit', 'Transfer', 'Airtime', 'Data', 'Bill Payment'];

export default function TransactionsPanel({ transactions, onDeleteTransaction, currencySymbol }: TransactionsPanelProps) {
  const [search, setSearch] = useState<string>('');
  const [selectedType, setSelectedType] = useState<TransactionType | 'all'>('all');

  const filtered = transactions.filter(t => {
    const matchesSearch = 
      (t.customerName?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (t.notes?.toLowerCase() || '').includes(search.toLowerCase()) ||
      t.amount.toString().includes(search);
    
    const matchesType = selectedType === 'all' || t.type === selectedType;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-emerald-100 dark:border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search amount, client, notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-505"
          />
        </div>

        {/* Categories tags row - Touch scrollable on mobile */}
        <div className="flex overflow-x-auto w-full md:w-auto md:flex-wrap items-center gap-1.5 justify-start md:justify-end pb-2 md:pb-0 scrollbar-none snap-x shrink-0">
          {TYPES.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-1.5 rounded-lg text-[11px] md:text-xs font-semibold capitalize transition-all cursor-pointer whitespace-nowrap snap-align-none select-none shrink-0 ${
                selectedType === type
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50/40 border border-emerald-100/50 dark:bg-slate-800 dark:border-slate-700 text-emerald-850 dark:text-slate-305 hover:bg-emerald-50'
              }`}
            >
              {type === 'all' ? 'All Types' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions list table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-805 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-emerald-50 dark:border-slate-850 bg-slate-50/40 dark:bg-slate-900 flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white uppercase tracking-wider font-display">
            Operational Audit Log
          </h3>
          <span className="text-xs font-bold bg-emerald-100/60 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-3 py-1 rounded-full whitespace-nowrap">
            {filtered.length} Record(s) Found
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <AlertCircle className="w-12 h-12 stroke-1 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold">No transactions match your filter query.</p>
          </div>
        ) : (
          <div>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-emerald-50 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px] tracking-wider bg-slate-50/30 dark:bg-slate-900">
                    <th className="py-3 px-5">Date & Time</th>
                    <th className="py-3 px-5">Client / Details</th>
                    <th className="py-3 px-5">Operation</th>
                    <th className="py-3 px-5 text-right">Amount</th>
                    <th className="py-3 px-5 text-right">Charge Collected</th>
                    <th className="py-3 px-5 text-right">Commission</th>
                    <th className="py-3 px-5 text-right font-display">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50 dark:divide-slate-800">
                  {filtered.map(tx => (
                    <tr key={tx.id} className="hover:bg-emerald-50/10 dark:hover:bg-slate-800 transition-colors font-medium">
                      <td className="py-4 px-5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        <span>{new Date(tx.date).toLocaleDateString()}</span>
                        <span className="block text-[10px] text-slate-400">{new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-bold text-slate-850 dark:text-slate-205">
                          {tx.customerName || <span className="italic text-slate-400 font-normal">Anonymous</span>}
                        </div>
                        <div className="text-[10px] text-slate-400 max-w-[180px] truncate" title={tx.notes}>
                          {tx.notes || 'No description logged.'}
                        </div>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold bg-emerald-50 dark:bg-slate-800 text-emerald-800 dark:text-emerald-400 border border-emerald-100 dark:border-transparent">
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right font-black text-slate-850 dark:text-white whitespace-nowrap">
                        {currencySymbol}{tx.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-5 text-right font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {tx.charge > 0 ? `+${currencySymbol}${tx.charge}` : '-'}
                      </td>
                      <td className="py-4 px-5 text-right font-semibold text-emerald-600 dark:text-teal-400 whitespace-nowrap">
                        {tx.commission > 0 ? `+${currencySymbol}${tx.commission}` : '-'}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            if (confirm(`Do you wish to delete transaction record of ${currencySymbol}${tx.amount}?`)) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-650 dark:hover:bg-rose-950/20 rounded-lg transition-all cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Responsive Cards View */}
            <div className="md:hidden divide-y divide-emerald-50/70 dark:divide-slate-800/80">
              {filtered.map(tx => (
                <div key={tx.id} className="p-4 space-y-3 hover:bg-emerald-50/5 dark:hover:bg-slate-850/40 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-50 dark:bg-slate-800 text-emerald-850 dark:text-emerald-400 border border-emerald-105">
                          {tx.type}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                          {new Date(tx.date).toLocaleDateString()} {new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-850 dark:text-slate-205">
                        {tx.customerName || <span className="italic text-slate-405 font-normal">Anonymous Client</span>}
                      </p>
                      {tx.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                          &ldquo;{tx.notes}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-slate-850 dark:text-white">
                        {currencySymbol}{tx.amount.toLocaleString()}
                      </span>
                      <div className="space-y-0.5 mt-1 font-semibold text-[10px]">
                        {tx.charge > 0 && (
                          <div className="text-emerald-600 dark:text-emerald-400">
                            Charge: +{currencySymbol}{tx.charge.toLocaleString()}
                          </div>
                        )}
                        {tx.commission > 0 && (
                          <div className="text-teal-600 dark:text-teal-400 font-bold">
                            Comm: +{currencySymbol}{tx.commission.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Audit: {tx.id.slice(0, 8)}
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Do you wish to delete transaction record of ${currencySymbol}${tx.amount}?`)) {
                          onDeleteTransaction(tx.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-rose-100 hover:bg-rose-50 dark:border-rose-955/30 text-rose-600 hover:text-rose-750 dark:hover:bg-rose-950/20 rounded-md text-[10px] font-bold transition-all cursor-pointer"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Entry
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
