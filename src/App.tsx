import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Wallet, 
  LayoutDashboard, 
  Receipt, 
  Users, 
  AreaChart, 
  Settings, 
  Lock, 
  LogOut, 
  Menu, 
  X,
  CreditCard,
  Sun,
  Moon,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types and Seed Data
import { Transaction, Expense, Debtor, AppNotification, AppSettings, User } from './types';
import { 
  DEFAULT_SETTINGS, 
  SEED_TRANSACTIONS, 
  SEED_EXPENSES, 
  SEED_DEBTORS, 
  SEED_NOTIFICATIONS 
} from './data/seedData';

// Modular UI Panel Actions
import PINLockScreen from './components/PINLockScreen';
import MetricCard from './components/MetricCard';
import TransactionForm from './components/TransactionForm';
import ExpenseForm from './components/ExpenseForm';
import CustomerLedger from './components/CustomerLedger';
import ReportDashboard from './components/ReportDashboard';
import DashboardOverview from './components/DashboardOverview';
import SettingsPanel from './components/SettingsPanel';
import TransactionsPanel from './components/TransactionsPanel';
import ExpensesPanel from './components/ExpensesPanel';
import AuthScreen from './components/AuthScreen';
import SplashScreen from './components/SplashScreen';

export default function App() {
  // 1. Registered operators list saved locally
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('pos_registered_users');
    return saved ? JSON.parse(saved) : [];
  });

  // 2. Active Logged-in Operator
  const [activeUser, setActiveUser] = useState<User | null>(() => {
    const activeId = localStorage.getItem('pos_active_user_id');
    if (activeId === 'usr-demo-sandbox') {
      return {
        id: 'usr-demo-sandbox',
        username: 'demo_operator',
        passwordHash: 'demo',
        agentName: 'Demo Agent (GTBank Express)',
        terminalId: 'EP-90822-X',
        profileEmoji: '🦁',
        createdAt: new Date().toISOString()
      };
    }
    if (activeId) {
      const savedUsers = localStorage.getItem('pos_registered_users');
      const users: User[] = savedUsers ? JSON.parse(savedUsers) : [];
      const found = users.find(u => u.id === activeId);
      return found || null;
    }
    return null;
  });

  // Dynamic user data states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [currencySymbol, setCurrencySymbol] = useState<string>('₦');

  // App lockout states
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Form Modals State
  const [isAddTxOpen, setIsAddTxOpen] = useState<boolean>(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState<boolean>(false);

  // Dynamic initialization whenever activeUser changes
  useEffect(() => {
    if (!activeUser) return;
    const userId = activeUser.id;

    // Load active key-values
    const txSaved = localStorage.getItem(`pos_txs_${userId}`);
    if (txSaved) {
      setTransactions(JSON.parse(txSaved));
    } else {
      setTransactions(userId === 'usr-demo-sandbox' ? SEED_TRANSACTIONS : []);
    }

    const expSaved = localStorage.getItem(`pos_expenses_${userId}`);
    if (expSaved) {
      setExpenses(JSON.parse(expSaved));
    } else {
      setExpenses(userId === 'usr-demo-sandbox' ? SEED_EXPENSES : []);
    }

    const debtSaved = localStorage.getItem(`pos_debtors_${userId}`);
    if (debtSaved) {
      setDebtors(JSON.parse(debtSaved));
    } else {
      setDebtors(userId === 'usr-demo-sandbox' ? SEED_DEBTORS : []);
    }

    const notifSaved = localStorage.getItem(`pos_notifications_${userId}`);
    if (notifSaved) {
      setNotifications(JSON.parse(notifSaved));
    } else {
      setNotifications(userId === 'usr-demo-sandbox' ? SEED_NOTIFICATIONS : [
        {
          id: `notif-welcome-${userId}`,
          title: 'Terminal Securely Initialized',
          message: `Logged in as operator '${activeUser.username}'. Start recording payments, bank payouts, and managing customer ledgers.`,
          timestamp: new Date().toISOString(),
          type: 'success',
          read: false
        }
      ]);
    }

    const settingsSaved = localStorage.getItem(`pos_settings_${userId}`);
    if (settingsSaved) {
      setSettings(JSON.parse(settingsSaved));
    } else {
      setSettings({
        ...DEFAULT_SETTINGS,
        agentName: activeUser.agentName,
        terminalId: activeUser.terminalId
      });
    }

    setCurrencySymbol(localStorage.getItem(`pos_currency_${userId}`) || '₦');
    setIsLocked(false);
  }, [activeUser]);

  // Sync state mutations cleanly back to localStorage
  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_txs_${activeUser.id}`, JSON.stringify(transactions));
  }, [transactions, activeUser]);

  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_expenses_${activeUser.id}`, JSON.stringify(expenses));
  }, [expenses, activeUser]);

  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_debtors_${activeUser.id}`, JSON.stringify(debtors));
  }, [debtors, activeUser]);

  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_notifications_${activeUser.id}`, JSON.stringify(notifications));
  }, [notifications, activeUser]);

  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_settings_${activeUser.id}`, JSON.stringify(settings));
  }, [settings, activeUser]);

  useEffect(() => {
    if (!activeUser) return;
    localStorage.setItem(`pos_currency_${activeUser.id}`, currencySymbol);
  }, [currencySymbol, activeUser]);

  // Darkmode toggling
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle registrations
  const handleRegisterUser = (newUser: User) => {
    const nextUsers = [...registeredUsers, newUser];
    setRegisteredUsers(nextUsers);
    localStorage.setItem('pos_registered_users', JSON.stringify(nextUsers));
  };

  // Handle successful login
  const handleLoginSuccess = (user: User, isDemo: boolean = false) => {
    if (isDemo) {
      setActiveUser({
        id: 'usr-demo-sandbox',
        username: 'demo_operator',
        passwordHash: 'demo',
        agentName: 'Demo Agent (GTBank Express)',
        terminalId: 'EP-90822-X',
        profileEmoji: '🦁',
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('pos_active_user_id', 'usr-demo-sandbox');
    } else {
      setActiveUser(user);
      localStorage.setItem('pos_active_user_id', user.id);
    }
  };

  // Logout dynamic session
  const handleUserLogout = () => {
    setActiveUser(null);
    localStorage.removeItem('pos_active_user_id');
    setCurrentTab('dashboard');
  };

  // Update operator user profile information
  const handleUpdateUserProfile = (newProfile: { agentName: string; profileEmoji: string; passwordHash?: string }) => {
    if (!activeUser) return;

    const updatedUser = {
      ...activeUser,
      agentName: newProfile.agentName,
      profileEmoji: newProfile.profileEmoji,
      ...(newProfile.passwordHash ? { passwordHash: newProfile.passwordHash } : {})
    };
    setActiveUser(updatedUser);

    // Save database registration unless demo sandbox
    if (activeUser.id !== 'usr-demo-sandbox') {
      const nextUsers = registeredUsers.map(u => u.id === activeUser.id ? updatedUser : u);
      setRegisteredUsers(nextUsers);
      localStorage.setItem('pos_registered_users', JSON.stringify(nextUsers));
    }

    // Sync settings brand name alongside
    setSettings(prev => ({
      ...prev,
      agentName: newProfile.agentName
    }));
  };

  // Helper notification dispatcher
  const dispatchNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const newNotif: AppNotification = {
      id: `notif-${Math.random().toString()}`,
      title,
      message,
      timestamp: new Date().toISOString(),
      type,
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Transaction Event handlers
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const tx: Transaction = {
      ...newTx,
      id: `tx-${Math.random().toString()}`
    };
    setTransactions(prev => [tx, ...prev]);
    dispatchNotification(
      'Transaction Registered',
      `Logged ${tx.type} operation of ${currencySymbol}${tx.amount.toLocaleString()}. Charges: ${currencySymbol}${tx.charge}`,
      'success'
    );
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    dispatchNotification('Transaction Deleted', 'Audited transaction list modified.', 'info');
  };

  // Expense Event handlers
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const exp: Expense = {
      ...newExp,
      id: `exp-${Math.random().toString()}`
    };
    setExpenses(prev => [exp, ...prev]);
    dispatchNotification(
      'Operational Outlay Logged',
      `Recorded ${exp.category} expense of ${currencySymbol}${exp.amount.toLocaleString()}.`,
      'warning'
    );
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    dispatchNotification('Expense Revoked', 'Audited expense log modified.', 'info');
  };

  // Debtor/Repayments Ledgers
  const handleAddDebtor = (newDebtor: Omit<Debtor, 'id' | 'amountPaid' | 'repayments'>) => {
    const debtor: Debtor = {
      ...newDebtor,
      id: `debt-${Math.random().toString()}`,
      amountPaid: 0,
      repayments: []
    };
    setDebtors(prev => [debtor, ...prev]);
    dispatchNotification(
      'New Debt Logged',
      `${debtor.customerName} owes ${currencySymbol}${debtor.amountOwed.toLocaleString()} set on system ledger.`,
      'warning'
    );
  };

  const handleDeleteDebtor = (id: string) => {
    setDebtors(prev => prev.filter(d => d.id !== id));
    dispatchNotification('Debtor Profile Deleted', 'Deleted profile and log from system databases.', 'info');
  };

  const handleAddRepayment = (debtorId: string, amount: number, notes?: string) => {
    setDebtors(prev => {
      return prev.map(d => {
        if (d.id === debtorId) {
          const newRepayment = {
            id: `rep-${Math.random().toString()}`,
            date: new Date().toISOString(),
            amount,
            notes
          };
          const nextRepayments = [...d.repayments, newRepayment];
          const nextPaid = d.amountPaid + amount;
          const isCleared = (d.amountOwed - nextPaid) <= 0;

          if (isCleared) {
            dispatchNotification(
              'Debt Cleared Success',
              `Account settled for ${d.customerName}. Congratulations!`,
              'success'
            );
          } else {
            dispatchNotification(
              'Partial Recovery Recorded',
              `${d.customerName} paid back ${currencySymbol}${amount.toLocaleString()}. Balance is ${currencySymbol}${((d.amountOwed) - nextPaid).toLocaleString()}`,
              'info'
            );
          }

          return {
            ...d,
            amountPaid: nextPaid,
            repayments: nextRepayments
          };
        }
        return d;
      });
    });
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleLogoutLock = () => {
    if (!settings.pinLockEnabled) {
      alert('Configure a PIN Code in settings first to lock your terminal!');
      return;
    }
    setIsLocked(true);
  };

  // Modular tabs switching
  const renderCurrentPanel = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardOverview
            transactions={transactions}
            expenses={expenses}
            debtors={debtors}
            notifications={notifications}
            currencySymbol={currencySymbol}
            onOpenAddTransaction={() => setIsAddTxOpen(true)}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
            onMarkNotificationRead={handleMarkNotificationRead}
            onSwitchTab={setCurrentTab}
            agentName={settings.agentName}
          />
        );
      case 'transactions':
        return (
          <TransactionsPanel
            transactions={transactions}
            onDeleteTransaction={handleDeleteTransaction}
            currencySymbol={currencySymbol}
          />
        );
      case 'expenses':
        return (
          <ExpensesPanel
            expenses={expenses}
            onDeleteExpense={handleDeleteExpense}
            currencySymbol={currencySymbol}
          />
        );
      case 'ledger':
        return (
          <CustomerLedger
            debtors={debtors}
            onAddDebtor={handleAddDebtor}
            onAddRepayment={handleAddRepayment}
            onDeleteDebtor={handleDeleteDebtor}
            currencySymbol={currencySymbol}
          />
        );
      case 'reports':
        return (
          <ReportDashboard
            transactions={transactions}
            expenses={expenses}
            debtors={debtors}
            currencySymbol={currencySymbol}
          />
        );
      case 'settings':
        return (
          <SettingsPanel
            settings={settings}
            onSetSettings={setSettings}
            currencySymbol={currencySymbol}
            onSetCurrencySymbol={setCurrencySymbol}
            activeUser={activeUser}
            onUpdateUserProfile={handleUpdateUserProfile}
          />
        );
      default:
        return <div>Tab Panel Not Found</div>;
    }
  };

  // Render splash screen first on app start
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  // Render Auth Screen on empty activeUser
  if (!activeUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        registeredUsers={registeredUsers}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  // Nav metadata helper
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Wallet },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'ledger', label: 'Debtors Ledger', icon: Users },
    { id: 'reports', label: 'Bi Analytics', icon: AreaChart },
    { id: 'settings', label: 'Terminal Setup', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-emerald-50/30 dark:bg-slate-950 transition-colors flex flex-col md:flex-row font-sans text-slate-800 dark:text-slate-100 overflow-x-hidden select-none">
      
      {/* 1. SECURE LOCK SCREEN */}
      {isLocked && settings.pinLockEnabled && (
        <PINLockScreen
          settings={settings}
          onUnlock={() => setIsLocked(false)}
          onSetSettings={setSettings}
        />
      )}

      {/* 2. SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-white dark:bg-slate-900/95 border-r border-emerald-100 dark:border-slate-800/80 shrink-0 select-none">
        <div>
          {/* Logo Brand banner */}
          <div className="p-6 border-b border-emerald-50 dark:border-slate-800/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl p-1 bg-slate-50 dark:bg-slate-800 rounded-lg selection:none">
                {activeUser.profileEmoji}
              </span>
              <div>
                <h1 className="text-sm font-black tracking-tight text-emerald-990 dark:text-emerald-400 font-display">
                  {settings.agentName.slice(0, 16)}
                </h1>
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-450 block">
                  OP: {activeUser.username}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation links */}
          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left group cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10'
                      : 'text-slate-650 dark:text-slate-405 hover:bg-emerald-50/60 hover:text-emerald-900 dark:hover:bg-slate-800/70 dark:hover:text-emerald-400'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-600'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-emerald-50 dark:border-slate-800/60 space-y-2.5">
          {/* Theme switcher */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full py-2 px-3 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800/70 text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-2 transition-all text-left cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Default Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-emerald-600" />
                <span>Stealth Dark Mode</span>
              </>
            )}
          </button>

          {/* Pin Lock/Unlock manual trigger */}
          {settings.pinLockEnabled && (
            <button
              onClick={handleLogoutLock}
              className="w-full py-1.5 px-3 rounded-lg hover:bg-rose-50 hover:text-rose-650 dark:hover:bg-rose-950/20 text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2 transition-all text-left cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Lock Terminal Pad</span>
            </button>
          )}

          {/* User Signout */}
          <button
            onClick={handleUserLogout}
            className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 dark:bg-slate-850 dark:hover:bg-rose-950/20 dark:text-slate-300 dark:hover:text-rose-400 border border-slate-100 dark:border-slate-800 font-bold text-[11px] flex items-center gap-2 transition-all text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-slate-400 hover:text-rose-500" />
            <span>Sign Out Session</span>
          </button>

          <div className="px-3 pt-1 flex items-center gap-1.5 text-[9px] text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0 text-emerald-600/60" />
            <span>Ver. 1.8.8 &bull; Offline Mode</span>
          </div>
        </div>
      </aside>

      {/* 3. MOBILE MENU BAR HEADER */}
      <header className="md:hidden flex items-center justify-between bg-white dark:bg-slate-900/95 px-5 py-4 border-b border-emerald-50 dark:border-slate-800 sticky top-0 z-30 select-none backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="text-xl shrink-0 select-none">
            {activeUser.profileEmoji}
          </span>
          <div>
            <h1 className="text-xs font-black text-slate-850 dark:text-white font-display leading-tight">{settings.agentName.slice(0, 16)}</h1>
            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 leading-none">OP: {activeUser.username}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {settings.pinLockEnabled && (
            <button
              onClick={handleLogoutLock}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-550 dark:text-slate-400 transition-all cursor-pointer"
              title="Lock Terminal"
            >
              <Lock className="w-4 h-4 text-slate-400 dark:text-slate-300" />
            </button>
          )}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-550 dark:text-slate-400 transition-all cursor-pointer"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-emerald-600" />}
          </button>

          <button
            onClick={handleUserLogout}
            className="p-2 hover:bg-rose-50 text-rose-600 dark:hover:bg-rose-950/20 rounded-lg transition-all cursor-pointer"
            title="Sign Out Operator"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 4. MAIN CONTENT FRAME */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 md:p-8 space-y-6 pb-24 md:pb-8">
        
        {/* Dynamic Panel Frame */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {renderCurrentPanel()}
          </motion.div>
        </AnimatePresence>

      </main>

      {/* 5. MOBILE BOTTOM NAV FOR WORKFLOW */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 border-t border-emerald-50 dark:border-slate-800 grid grid-cols-6 z-20 px-1 shadow-lg items-center select-none backdrop-blur-md">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'transactions', label: 'Txs', icon: Wallet },
          { id: 'expenses', label: 'Expenses', icon: Receipt },
          { id: 'ledger', label: 'Debts', icon: Users },
          { id: 'reports', label: 'BI', icon: AreaChart },
          { id: 'settings', label: 'Setup', icon: Settings },
        ].map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all gap-1 cursor-pointer ${
                isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
              }`}
            >
              <Icon className="w-4.5 h-4.5" />
              <span className={`text-[8px] font-bold tracking-tight leading-none ${isActive ? 'font-black text-emerald-600 dark:text-emerald-400' : 'font-semibold text-slate-400 dark:text-slate-500'}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 7. DIALOG PORTAL : TRANSACTION ENTRY */}
      {isAddTxOpen && (
        <TransactionForm
          onAddTransaction={handleAddTransaction}
          onClose={() => setIsAddTxOpen(false)}
          currencySymbol={currencySymbol}
        />
      )}

      {/* 8. DIALOG PORTAL : EXPENSE ENTRY */}
      {isAddExpenseOpen && (
        <ExpenseForm
          onAddExpense={handleAddExpense}
          onClose={() => setIsAddExpenseOpen(false)}
          currencySymbol={currencySymbol}
        />
      )}

    </div>
  );
}
