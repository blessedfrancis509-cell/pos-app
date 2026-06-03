import React from 'react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  TrendingUp, 
  Banknote, 
  ArrowDown, 
  ArrowUp,
  TrendingDown, 
  Zap, 
  ArrowRightLeft, 
  Smartphone,
  Wifi, 
  AlertCircle,
  FileText,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Bell,
  CheckCheck,
  ChevronRight
} from 'lucide-react';
import { Transaction, Expense, Debtor, AppNotification } from '../types';

interface DashboardOverviewProps {
  transactions: Transaction[];
  expenses: Expense[];
  debtors: Debtor[];
  notifications: AppNotification[];
  currencySymbol: string;
  onOpenAddTransaction: () => void;
  onOpenAddExpense: () => void;
  onMarkNotificationRead: (id: string) => void;
  onSwitchTab: (tab: string) => void;
  agentName: string;
}

export default function DashboardOverview({
  transactions,
  expenses,
  debtors,
  notifications,
  currencySymbol,
  onOpenAddTransaction,
  onOpenAddExpense,
  onMarkNotificationRead,
  onSwitchTab,
  agentName
}: DashboardOverviewProps) {

  // Aggregate stats derived strictly for TODAY (Wednesday, June 3, 2026 based on metadata)
  const todayStats = React.useMemo(() => {
    const today = new Date('2026-06-03T18:45:45Z');
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const todaysTxs = transactions.filter(t => new Date(t.date) >= startOfToday);
    const todaysExps = expenses.filter(e => new Date(e.date) >= startOfToday);

    const totalTransactionVolume = todaysTxs.reduce((sum, t) => sum + t.amount, 0);
    const charges = todaysTxs.reduce((sum, t) => sum + t.charge, 0);
    const commissions = todaysTxs.reduce((sum, t) => sum + t.commission, 0);
    const totalExpenses = todaysExps.reduce((sum, e) => sum + e.amount, 0);

    const totalIncome = charges + commissions;
    const netProfit = totalIncome - totalExpenses;
    const txCount = todaysTxs.length;

    return {
      totalTransactionVolume,
      charges,
      commissions,
      totalIncome,
      totalExpenses,
      netProfit,
      txCount,
      todaysTxs,
      todaysExps
    };
  }, [transactions, expenses]);

  // Combined recent operations for clean timelines
  const combinedRecentLogs = React.useMemo(() => {
    const logs: Array<{
      id: string;
      date: string;
      title: string;
      type: 'transaction' | 'expense';
      amount: number;
      secondaryInfo: string;
      category: string;
    }> = [];

    transactions.forEach(t => {
      logs.push({
        id: t.id,
        date: t.date,
        title: `${t.type} Info`,
        type: 'transaction',
        amount: t.amount,
        secondaryInfo: t.customerName ? `Client: ${t.customerName}` : 'No Client Logged',
        category: t.type
      });
    });

    expenses.forEach(e => {
      logs.push({
        id: e.id,
        date: e.date,
        title: e.description,
        type: 'expense',
        amount: e.amount,
        secondaryInfo: e.category,
        category: 'expense'
      });
    });

    // Sort by chronological descending order
    return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  }, [transactions, expenses]);

  const activeDebtorsCount = debtors.filter(d => (d.amountOwed - d.amountPaid) > 0).length;

  return (
    <div className="space-y-6">
      
      {/* Greetings Header Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-emerald-100 dark:border-slate-800/85 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <p className="text-[10px] text-emerald-650 dark:text-emerald-405 font-bold uppercase tracking-widest">
            Terminal Live Dashboard
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight font-display">
            Greetings, {agentName}! 👋
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current system time: <span className="font-mono text-emerald-600 dark:text-emerald-405 font-bold">2026-06-03 18:45 UTC</span>
          </p>
        </div>

        {/* Notifications badge */}
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => onSwitchTab('reports')}
            className="px-4 py-2 bg-white hover:bg-emerald-50 border border-emerald-100 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700 rounded-lg text-xs font-bold text-emerald-700 dark:text-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Clock className="w-4 h-4 text-emerald-600" />
            Audit Reports
          </button>
        </div>
      </div>

      {/* KPI Performance Quad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1 - Volume */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Volume</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white font-display">
              {currencySymbol}{todayStats.totalTransactionVolume.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-emerald-655 dark:text-emerald-400 font-semibold mt-3">
            {todayStats.txCount} Daily Transactions
          </p>
        </div>

        {/* Metric 2 - Income */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Income</p>
            <p className="text-2xl font-black text-emerald-655 dark:text-emerald-400 font-display">
              {currencySymbol}{todayStats.totalIncome.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-slate-450 dark:text-slate-400 mt-2">
            Charges + Commission
          </p>
        </div>

        {/* Metric 3 - Expenses */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Expenses</p>
            <p className="text-2xl font-black text-rose-500 font-display">
              {currencySymbol}{todayStats.totalExpenses.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-slate-450 dark:text-slate-400 mt-2">
            Data & Transport
          </p>
        </div>

        {/* Metric 4 - Net Profit Highlight */}
        <div className="bg-emerald-900 p-5 rounded-xl shadow-md border-emerald-950 flex flex-col justify-between text-white">
          <div>
            <p className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-widest mb-1">Net Profit</p>
            <p className="text-2xl font-black font-display text-white">
              {currencySymbol}{todayStats.netProfit.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-emerald-200 mt-2">
            Daily Performance: 88%
          </p>
        </div>

      </div>

      {/* Notifications and Alerts Feed */}
      {notifications.length > 0 && (
        <div className="bg-amber-50/40 dark:bg-amber-950/15 rounded-xl border border-amber-200/60 dark:border-amber-900/40 p-4">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-400 mb-2">
            <Bell className="w-4 h-4 text-amber-600 animate-pulse" />
            <h4 className="text-[10px] font-extrabold tracking-wider uppercase">Active Agent Alerts</h4>
          </div>
          <div className="space-y-2">
            {notifications.map(n => (
              <div 
                key={n.id} 
                className={`text-xs p-3 rounded-xl flex items-start justify-between gap-4 transition-all ${
                  n.read ? 'bg-white/40 dark:bg-slate-900/40 opacity-60' : 'bg-white dark:bg-slate-900 shadow-xs border border-amber-100 dark:border-transparent'
                }`}
              >
                <div className="space-y-1">
                  <p className="font-extrabold text-slate-850 dark:text-white flex items-center gap-1.5">
                    {n.title}
                    {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-amber-605" />}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">{n.message}</p>
                </div>
                {!n.read && (
                  <button
                    onClick={() => onMarkNotificationRead(n.id)}
                    className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200/60 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-transparent rounded text-amber-800 dark:text-amber-400 text-[10px] font-bold shrink-0 transition-all cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GIANT ACTION BUTTONS FOR QUICK TRANSACTION ENTRY */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-extrabold uppercase text-emerald-800 dark:text-emerald-400 tracking-widest">
          Rapid Operational Entry
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <button
            type="button"
            onClick={onOpenAddTransaction}
            className="p-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 hover:shadow-md text-white transition-all transform active:scale-98 text-left relative overflow-hidden group cursor-pointer"
          >
            <div className="relative z-10 space-y-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg font-display">
                +
              </div>
              <h4 className="text-base font-bold font-display">New Trans. / Register Transaction</h4>
              <p className="text-xs text-emerald-100 max-w-sm leading-snug">
                Log deposits, withdrawals, transfers, airtime & utilities subscriptions instantly.
              </p>
            </div>
            <div className="absolute right-4 bottom-2 text-white/5 group-hover:scale-105 transition-all pointer-events-none">
              <Banknote className="w-20 h-20 stroke-[1.2]" />
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAddExpense}
            className="p-6 rounded-xl bg-white hover:bg-emerald-50/50 border-2 border-emerald-100 text-emerald-850 dark:bg-slate-900 dark:border-slate-800 dark:hover:bg-slate-800/80 dark:text-emerald-400 transition-all transform active:scale-98 text-left relative overflow-hidden group cursor-pointer"
          >
            <div className="relative z-10 space-y-2">
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-slate-800 flex items-center justify-center font-bold text-lg font-display text-emerald-705 dark:text-emerald-400">
                −
              </div>
              <h4 className="text-base font-bold font-display">Record Outflow/Expense</h4>
              <p className="text-xs text-slate-500 dark:text-slate-405 max-w-sm leading-snug">
                Log recurring bills, rent, shop generator support, local levies, transport, and airtime.
              </p>
            </div>
            <div className="absolute right-4 bottom-2 text-emerald-800/5 dark:text-white/5 group-hover:scale-105 transition-all pointer-events-none">
              <TrendingDown className="w-20 h-20 stroke-[1.2]" />
            </div>
          </button>

        </div>
      </div>

      {/* Ledger and Timeline Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TIMELINE OF RECENT ACTIONS (Left 2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-800/80 overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 border-b border-emerald-50 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 dark:text-white font-display">Recent Transactions</h2>
            <button
              onClick={() => onSwitchTab('transactions')}
              className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-0.5 cursor-pointer uppercase tracking-wider"
            >
              View All
            </button>
          </div>

          {combinedRecentLogs.length === 0 ? (
            <div className="p-12 text-center text-slate-400 dark:text-slate-505">
              No actions logged for this terminal cycle.
            </div>
          ) : (
            <div className="overflow-auto flex-1">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-emerald-50 dark:border-slate-800">
                  <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-emerald-50 dark:divide-slate-800 font-medium">
                  {combinedRecentLogs.map((log) => {
                    const isTx = log.type === 'transaction';
                    return (
                      <tr key={log.id} className="hover:bg-emerald-50/10 dark:hover:bg-slate-800 transition-colors">
                        <td className={`px-4 py-3 font-semibold ${
                          isTx 
                            ? log.category === 'Withdrawal' ? 'text-emerald-800 dark:text-emerald-400'
                              : log.category === 'Transfer' ? 'text-blue-600 dark:text-blue-400'
                              : log.category === 'Airtime' ? 'text-orange-600'
                              : 'text-emerald-700'
                            : 'text-rose-600'
                        }`}>
                          {log.category === 'expense' ? 'Operational Outlay' : log.category}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                          {currencySymbol}{log.amount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">
                          {log.title} &bull; <span className="italic text-[11px]">{log.secondaryInfo}</span>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-slate-400">
                          {new Date(log.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* LEDGER OVERVIEW / DEBT DANGER BOX (Right 1 col) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-800/80 p-5 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <h2 className="font-bold text-slate-700 dark:text-white font-display">Outstanding Debts</h2>
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-emerald-50 dark:border-slate-800/80 space-y-3.5">
              {debtors.slice(0, 3).map(d => {
                const unpaid = d.amountOwed - d.amountPaid;
                if (unpaid <= 0) return null;
                return (
                  <div key={d.id} className="flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-805 dark:text-slate-200">{d.customerName}</p>
                      <p className="text-[10px] text-slate-400 uppercase">
                        {d.repayments.length > 0 
                          ? `Last paid: ${new Date(d.repayments[d.repayments.length - 1].date).toLocaleDateString()}` 
                          : 'No repayments yet'}
                      </p>
                    </div>
                    <p className="font-bold text-red-600">
                      {currencySymbol}{unpaid.toLocaleString()}
                    </p>
                  </div>
                );
              })}

              <div className="pt-4 border-t border-emerald-50 dark:border-slate-700">
                <div className="flex justify-between text-slate-500 dark:text-slate-400 font-bold">
                  <span className="text-[10px] uppercase font-bold tracking-tight">Total Owed:</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    {currencySymbol}{debtors.reduce((sum, d) => sum + (d.amountOwed - d.amountPaid), 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {activeDebtorsCount > 0 && (
              <div className="p-3 rounded-lg bg-red-500/5 text-slate-600 dark:text-slate-350 text-[11px] leading-relaxed flex items-start gap-2 border border-red-550/10">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Audit Warning:</strong> Send quick payment prompt for outstanding debts.
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => onSwitchTab('ledger')}
            className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-355 rounded-lg text-xs font-bold uppercase tracking-widest"
          >
            Full Ledger
          </button>
        </div>

      </div>

    </div>
  );
}
