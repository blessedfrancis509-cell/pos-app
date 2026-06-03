import React, { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  TrendingUp, 
  CreditCard, 
  Calendar, 
  Download, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingDown,
  Award
} from 'lucide-react';
import { Transaction, Expense, Debtor } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface ReportDashboardProps {
  transactions: Transaction[];
  expenses: Expense[];
  debtors: Debtor[];
  currencySymbol: string;
}

export default function ReportDashboard({ transactions, expenses, debtors, currencySymbol }: ReportDashboardProps) {
  const [timeframe, setTimeframe] = useState<'today' | 'weekly' | 'monthly' | 'all'>('monthly');

  // Filter helper based on exact dates
  const filteredData = useMemo(() => {
    const now = new Date('2026-06-03T18:45:45Z'); // Locked to user's absolute metadata clock
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfSevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const txs = transactions.filter(t => {
      const dbDate = new Date(t.date);
      if (timeframe === 'today') return dbDate >= startOfToday;
      if (timeframe === 'weekly') return dbDate >= startOfSevenDaysAgo;
      if (timeframe === 'monthly') return dbDate >= startOfMonth;
      return true; // all
    });

    const exps = expenses.filter(e => {
      const dbDate = new Date(e.date);
      if (timeframe === 'today') return dbDate >= startOfToday;
      if (timeframe === 'weekly') return dbDate >= startOfSevenDaysAgo;
      if (timeframe === 'monthly') return dbDate >= startOfMonth;
      return true; // all
    });

    return { txs, exps };
  }, [transactions, expenses, timeframe]);

  // Financial aggregates
  const stats = useMemo(() => {
    const { txs, exps } = filteredData;

    const totalTransactionVolume = txs.reduce((sum, t) => sum + t.amount, 0);
    const totalCharges = txs.reduce((sum, t) => sum + t.charge, 0);
    const totalCommissions = txs.reduce((sum, t) => sum + t.commission, 0);
    const totalIncome = totalCharges + totalCommissions;
    
    const totalExpenses = exps.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalIncome - totalExpenses;
    const count = txs.length;

    return {
      totalTransactionVolume,
      totalCharges,
      totalCommissions,
      totalIncome,
      totalExpenses,
      netProfit,
      count
    };
  }, [filteredData]);

  // Prepare chart data for Recharts (Income vs Expenses trend)
  const barChartData = useMemo(() => {
    // Collect last 6 transactions/expenses to show dynamic visual breakdown
    const { txs, exps } = filteredData;
    
    const groups: { [key: string]: { income: number; expenses: number; commissions: number } } = {};

    txs.forEach(t => {
      const day = new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!groups[day]) groups[day] = { income: 0, expenses: 0, commissions: 0 };
      groups[day].income += t.charge;
      groups[day].commissions += t.commission;
    });

    exps.forEach(e => {
      const day = new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!groups[day]) groups[day] = { income: 0, expenses: 0, commissions: 0 };
      groups[day].expenses += e.amount;
    });

    return Object.keys(groups).map(day => ({
      name: day,
      Income: groups[day].income + groups[day].commissions,
      Expenses: groups[day].expenses,
      Commissions: groups[day].commissions
    })).slice(-6); // Only standard last 6 entries for clarity
  }, [filteredData]);

  // Pie chart categories breakdown
  const pieChartData = useMemo(() => {
    const { txs } = filteredData;
    const counts: { [key: string]: number } = {};

    txs.forEach(t => {
      counts[t.type] = (counts[t.type] || 0) + 1;
    });

    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key]
    }));
  }, [filteredData]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444'];

  // Exports CSV
  const handleExportCSV = () => {
    const { txs } = filteredData;
    if (txs.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = ['Date', 'Type', 'Amount', 'Customer Charge', 'Commission Earned', 'Customer Name', 'Notes'];
    const rows = txs.map(t => [
      new Date(t.date).toLocaleString(),
      t.type,
      t.amount,
      t.charge,
      t.commission,
      t.customerName || 'None',
      t.notes || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `POS_Profit_Report_${timeframe}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Timeframe filter toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-emerald-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-650" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
            Select Report Frame
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end">
          {(['today', 'weekly', 'monthly', 'all'] as const).map(option => (
            <button
              type="button"
              key={option}
              onClick={() => setTimeframe(option)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize cursor-pointer ${
                timeframe === option
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50/40 border border-emerald-100/50 dark:bg-slate-850 dark:border-slate-705 text-emerald-850 dark:text-slate-300 hover:bg-emerald-50'
              }`}
            >
              {option === 'all' ? 'All Time' : option}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stats Quadrant */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1 - Volume */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest mb-1">
              Total Business Volume
            </p>
            <p className="text-2xl font-black text-slate-900 dark:text-white font-display">
              {currencySymbol}{stats.totalTransactionVolume.toLocaleString()}
            </p>
          </div>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-3 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-emerald-605" />
            Across {stats.count} operations
          </p>
        </div>

        {/* Metric 2 - Gross income */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest mb-1">
              Gross Income
            </p>
            <p className="text-2xl font-black text-emerald-655 dark:text-emerald-400 font-display">
              {currencySymbol}{stats.totalIncome.toLocaleString()}
            </p>
          </div>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-2 flex items-center gap-1">
            <span className="font-extrabold text-emerald-600">+{currencySymbol}{stats.totalCommissions}</span> commission portion
          </p>
        </div>

        {/* Metric 3 - Expenses */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-emerald-100 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest mb-1">
              Expenses Outflow
            </p>
            <p className="text-2xl font-black text-rose-500 font-display">
              {currencySymbol}{stats.totalExpenses.toLocaleString()}
            </p>
          </div>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-2 flex items-center gap-1">
            <span className="font-bold text-rose-600">{filteredData.exps.length}</span> individual expense items
          </p>
        </div>

        {/* Metric 4 - Net Profit Highlight */}
        <div className="bg-emerald-900 p-5 rounded-xl shadow-md border-emerald-950 flex flex-col justify-between text-white">
          <div>
            <p className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-widest mb-1">Terminal Net Profit</p>
            <p className="text-2xl font-black font-display text-white">
              {currencySymbol}{stats.netProfit.toLocaleString()}
            </p>
          </div>
          <p className="text-[10px] text-emerald-100 mt-2">
            {stats.netProfit >= 0 ? (
              <span className="text-emerald-250 font-bold flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300 inline" /> Net profit compliant
              </span>
            ) : (
              <span className="text-rose-350 font-bold flex items-center gap-0.5">
                <ArrowDownRight className="w-3.5 h-3.5 text-rose-300 inline" /> Operational deficit
              </span>
            )}
          </p>
        </div>

      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Income vs Expense Graph */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800/85 shadow-xs">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white mb-4 flex items-center gap-1.5 uppercase tracking-wider font-display">
            <TrendingUp className="w-4 h-4 text-emerald-605" />
            Financial Health Trend (Income vs Expense)
          </h3>
          <div className="h-64 cursor-default">
            {barChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Insufficient record variance to show timeline chart.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis stroke="#888888" fontSize={11} width={40} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }} 
                    formatter={(val) => [`${currencySymbol}${val}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#e11d48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Types Share (Pie Chart) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800/85 shadow-xs">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white mb-4 flex items-center gap-1.5 uppercase tracking-wider font-display">
            <Award className="w-4 h-4 text-emerald-605" />
            Operation Variety Ratio
          </h3>
          <div className="h-64 flex flex-col justify-between">
            {pieChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Register transactions to populate variety shares.
              </div>
            ) : (
              <>
                <div className="flex-1 min-h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} logs`, 'Type']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Labels Indicator Grid */}
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  {pieChartData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center gap-1">
                      <span 
                        className="w-2.5 h-2.5 rounded-full block border-2 border-white dark:border-slate-800 shadow-sm"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <span className="truncate font-medium text-slate-600 dark:text-slate-350 capitalize">
                        {entry.name}: <strong className="font-extrabold text-slate-800 dark:text-white">{entry.value}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Backup and Report Actions Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800/85 text-center shadow-xs">
        <h4 className="text-sm font-bold text-slate-855 dark:text-white font-display">External Auditing & Backups</h4>
        <p className="text-xs text-slate-400 dark:text-slate-400 mt-1 max-w-lg mx-auto">
          Need physical prints or spreadsheet compliance? Export your calculated records instantly to native formats.
        </p>
        
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <button
            onClick={handleExportCSV}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs hover:scale-101 transition-all cursor-pointer active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-102" />
            Download Excel/CSV Format
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-205 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Print Daily Invoice Summary
          </button>
        </div>
      </div>

    </div>
  );
}
