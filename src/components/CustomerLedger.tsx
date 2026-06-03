import React, { useState } from 'react';
import { Users, Plus, Phone, Calendar, ArrowRightLeft, DollarSign, Search, Trash2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Debtor, Repayment } from '../types';

interface CustomerLedgerProps {
  debtors: Debtor[];
  onAddDebtor: (debtor: Omit<Debtor, 'id' | 'amountPaid' | 'repayments'>) => void;
  onAddRepayment: (debtorId: string, amount: number, notes?: string) => void;
  onDeleteDebtor: (debtorId: string) => void;
  currencySymbol: string;
}

export default function CustomerLedger({ debtors, onAddDebtor, onAddRepayment, onDeleteDebtor, currencySymbol }: CustomerLedgerProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddDebtor, setShowAddDebtor] = useState<boolean>(false);
  const [selectedDebtor, setSelectedDebtor] = useState<Debtor | null>(null);
  
  // Form states for new debtor
  const [newName, setNewName] = useState<string>('');
  const [newPhone, setNewPhone] = useState<string>('');
  const [newOwed, setNewOwed] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');

  // Form states for repayment
  const [repaymentAmount, setRepaymentAmount] = useState<string>('');
  const [repaymentNotes, setRepaymentNotes] = useState<string>('');

  const handleAddDebtorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const owedNum = Number(newOwed);
    if (!newName.trim() || isNaN(owedNum) || owedNum <= 0) {
      alert('Please fill in customer name and a valid starting debt amount.');
      return;
    }
    onAddDebtor({
      customerName: newName.trim(),
      phoneNumber: newPhone.trim(),
      amountOwed: owedNum,
      notes: newNotes.trim() || undefined
    });
    setNewName('');
    setNewPhone('');
    setNewOwed('');
    setNewNotes('');
    setShowAddDebtor(false);
  };

  const handleAddRepaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebtor) return;
    const repNum = Number(repaymentAmount);
    const balance = selectedDebtor.amountOwed - selectedDebtor.amountPaid;
    
    if (isNaN(repNum) || repNum <= 0 || repNum > balance) {
      alert(`Please enter a valid repayment amount up to the current balance of ${currencySymbol}${balance.toLocaleString()}`);
      return;
    }

    onAddRepayment(selectedDebtor.id, repNum, repaymentNotes.trim() || undefined);
    
    // Update local modal view state reflectively
    const updatedUser = debtors.find(d => d.id === selectedDebtor.id);
    if (updatedUser) {
      setSelectedDebtor({
        ...updatedUser,
        amountPaid: updatedUser.amountPaid + repNum,
        repayments: [
          ...updatedUser.repayments,
          { id: Math.random().toString(), date: new Date().toISOString(), amount: repNum, notes: repaymentNotes.trim() }
        ]
      });
    } else {
      setSelectedDebtor(null);
    }
    
    setRepaymentAmount('');
    setRepaymentNotes('');
  };

  // Safe search match
  const filteredDebtors = debtors.filter(d => 
    d.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.phoneNumber.includes(searchQuery)
  );

  const totalOutstanding = debtors.reduce((sum, d) => sum + (d.amountOwed - d.amountPaid), 0);

  return (
    <div className="space-y-6">
      
      {/* Ledger Header KPI Widget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-900 rounded-xl p-6 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-widest mb-1">
              Outstanding Ledger Credit
            </p>
            <h3 className="text-3xl font-black font-display text-white">{currencySymbol}{totalOutstanding.toLocaleString()}</h3>
            <p className="text-xs text-emerald-100 mt-2">
              Outstanding arrears across {debtors.filter(d => d.amountOwed > d.amountPaid).length} active debtors.
            </p>
          </div>
          <div className="absolute right-4 bottom-4 text-emerald-850/10 z-0 pointer-events-none">
            <Users className="w-24 h-24 stroke-[1.5]" />
          </div>
        </div>

        {/* Ledger quick actions and search */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800/80 flex flex-col justify-between shadow-xs">
          <div className="space-y-1.5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white font-display">Ledger Audits & Additions</h4>
            <p className="text-xs text-slate-400 dark:text-slate-400">
              Easily record customers who have physical cash deficits or outstanding service balances.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search phone/customer..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs border border-emerald-100/75 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-505"
              />
            </div>
            <button
              onClick={() => setShowAddDebtor(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Record Debt
            </button>
          </div>
        </div>
      </div>

      {/* Debtors List Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-805 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-emerald-50 dark:border-slate-850 bg-slate-50/40 dark:bg-slate-900 flex items-center justify-between">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white uppercase tracking-wider font-display flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            Debtors Directory List
          </h3>
          <span className="text-xs font-bold bg-emerald-100/60 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1 rounded-full">
            {filteredDebtors.length} Debtor(s)
          </span>
        </div>

        {filteredDebtors.length === 0 ? (
          <div className="p-12 text-center text-slate-400 dark:text-slate-505">
            <AlertCircle className="w-12 h-12 stroke-1 mx-auto text-slate-300 dark:text-slate-600 mb-2 animate-bounce" />
            <p className="text-sm font-semibold">No debts logged on the system.</p>
            <p className="text-xs text-slate-450 mt-1">Click [Record Debt] to create your first outstanding account.</p>
          </div>
        ) : (
          <div className="divide-y divide-emerald-50 dark:divide-slate-800">
            {filteredDebtors.map(debtor => {
              const balance = debtor.amountOwed - debtor.amountPaid;
              const isCleared = balance <= 0;

              return (
                <div 
                  key={debtor.id} 
                  className="flex flex-col md:flex-row md:items-center justify-between p-5 hover:bg-emerald-50/10 dark:hover:bg-slate-800 transition-all gap-4 animate-fade-in"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base font-display">
                        {debtor.customerName}
                      </span>
                      {isCleared ? (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 font-bold px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" />
                          Cleared
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 font-bold px-2 py-0.5 rounded-md">
                          <AlertCircle className="w-3 h-3" />
                          Pending Payment
                        </span>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-550 dark:text-slate-400">
                      {debtor.phoneNumber && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-slate-450" />
                          {debtor.phoneNumber}
                        </span>
                      )}
                      {debtor.notes && (
                        <span className="italic text-slate-400 dark:text-slate-500">
                          &ldquo;{debtor.notes}&rdquo;
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Financial Breakdown Info */}
                  <div className="flex items-center gap-4 text-right justify-between md:justify-end">
                    <div className="text-left md:text-right">
                      <div className="text-[10px] text-slate-450 uppercase font-bold">Outstanding Balance</div>
                      <div className={`text-base font-black font-display ${isCleared ? 'text-emerald-600 dark:text-emerald-450' : 'text-red-600 dark:text-rose-450'}`}>
                        {currencySymbol}{balance.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        Paid {currencySymbol}{debtor.amountPaid.toLocaleString()} / Owed {currencySymbol}{debtor.amountOwed.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedDebtor(debtor)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-750 dark:text-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
                      >
                        Ledger Log
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Do you wish to delete debtor record for ${debtor.customerName}?`)) {
                            onDeleteDebtor(debtor.id);
                          }
                        }}
                        className="p-1.5 border border-emerald-100/40 dark:border-transparent text-slate-400 hover:text-red-600 dark:hover:bg-red-955/20 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                        title="Delete Debt Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: Add Debtor Modal */}
      {showAddDebtor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-xl w-full max-w-md shadow-xl overflow-hidden border border-emerald-100 dark:border-slate-800">
            <div className="px-6 py-5 bg-emerald-900 text-white flex items-center justify-between">
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                <Users className="w-5 h-5 text-white animate-pulse" />
                Record Customer Debt
              </h2>
              <button
                type="button"
                onClick={() => setShowAddDebtor(false)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDebtorSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Seyi Babajide"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-555"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="0803..."
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-555"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Amount Owed ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="5000"
                    value={newOwed}
                    onChange={e => setNewOwed(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-555"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Repayment terms / Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason customer owes money, promise date, bank network failure, etc."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-emerald-555"
                />
              </div>

              <div className="pt-4 border-t border-emerald-50 dark:border-slate-805 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddDebtor(false)}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  Confirm Debt Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Record Repayments & Show History Modal */}
      {selectedDebtor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-40 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-xl w-full max-w-lg shadow-xl overflow-hidden border border-emerald-100 dark:border-slate-800">
            <div className="px-6 py-5 bg-emerald-950 text-white flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold font-display">{selectedDebtor.customerName} &mdash; Ledger Account</h2>
                <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider font-semibold">Phone: {selectedDebtor.phoneNumber || 'None'}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDebtor(null)}
                className="p-1 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              
              {/* Debt Info Card */}
              <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-xl grid grid-cols-3 gap-2 text-center border border-emerald-50 dark:border-slate-800">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-405 block">Total Owed</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {currencySymbol}{selectedDebtor.amountOwed.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-405 block">Total Paid</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {currencySymbol}{selectedDebtor.amountPaid.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-405 block">Balance</span>
                  <p className="text-sm font-bold text-red-640 dark:text-rose-400 mt-0.5 font-mono">
                    {currencySymbol}{(selectedDebtor.amountOwed - selectedDebtor.amountPaid).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Repayments History */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wide">
                  Repayment Transaction Logs
                </h4>
                {selectedDebtor.repayments && selectedDebtor.repayments.length > 0 ? (
                  <div className="space-y-3.5 border-l-2 border-emerald-500 pl-4 py-1.5">
                    {selectedDebtor.repayments.map((rep, idx) => (
                      <div key={rep.id || idx} className="text-xs space-y-0.5 relative">
                        <div className="absolute w-2 h-2 bg-emerald-500 rounded-full -left-[20.5px] top-1.5 border border-white" />
                        <div className="flex items-center justify-between font-bold dark:text-slate-200">
                          <span>Payment Received</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                            +{currencySymbol}{rep.amount.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>{new Date(rep.date).toLocaleString()}</span>
                          {rep.notes && <span className="italic font-medium">&ldquo;{rep.notes}&rdquo;</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-405 dark:text-slate-500 italic p-3 bg-slate-50 dark:bg-slate-850 rounded-lg text-center border border-slate-100 dark:border-transparent">
                    No repayments have been recorded yet.
                  </p>
                )}
              </div>

              {/* Form to submit repayment if balance exists */}
              {selectedDebtor.amountOwed - selectedDebtor.amountPaid > 0 ? (
                <form onSubmit={handleAddRepaymentSubmit} className="pt-4 border-t border-emerald-50 dark:border-slate-805 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white font-display">Log Repayment Recovery</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-405 block mb-1 uppercase tracking-tight">Amount ({currencySymbol})</label>
                      <input
                        type="number"
                        required
                        max={selectedDebtor.amountOwed - selectedDebtor.amountPaid}
                        placeholder="e.g. 1000"
                        value={repaymentAmount}
                        onChange={e => setRepaymentAmount(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-555"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-450 block mb-1 uppercase tracking-tight">Notes (Optional)</label>
                      <input
                        type="text"
                        placeholder="Cash collection description"
                        value={repaymentNotes}
                        onChange={e => setRepaymentNotes(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-555"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs active:scale-95 transition-all text-center cursor-pointer"
                  >
                    Post Repayment Entry
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-emerald-55 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1.5 border border-emerald-105">
                  <CheckCircle2 className="w-4 h-4 animate-bounce" />
                  This customer account has been completely settled!
                </div>
              )}

              <div className="flex justify-end pt-2 border-t border-emerald-50 dark:border-slate-805">
                <button
                  type="button"
                  onClick={() => setSelectedDebtor(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-805 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-300 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Close Account view
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
