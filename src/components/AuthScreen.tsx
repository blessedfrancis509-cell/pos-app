import React, { useState } from 'react';
import { 
  Wallet, 
  User, 
  Lock, 
  Terminal, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldAlert,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserType } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (user: UserType, isDemo?: boolean) => void;
  registeredUsers: UserType[];
  onRegisterUser: (user: UserType) => void;
}

const AVATAR_EMOJIS = ['💼', '🚀', '⭐', '👑', '🏦', '💳', '💸', '🦁', '🔥', '⚡'];

export default function AuthScreen({ onLoginSuccess, registeredUsers, onRegisterUser }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  // Login values
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Register values
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAgentName, setRegAgentName] = useState('');
  const [regTerminalId, setRegTerminalId] = useState('');
  const [regEmoji, setRegEmoji] = useState('💼');

  // Interactive error feed
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Password reveal states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const user = registeredUsers.find(
      u => u.username.toLowerCase() === loginUsername.trim().toLowerCase()
    );

    if (!user) {
      setErrorMessage('No terminal operator account found with this username.');
      return;
    }

    if (user.passwordHash !== loginPassword) {
      setErrorMessage('Incorrect authorization credentials. Please verify your password.');
      return;
    }

    onLoginSuccess(user, false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (regUsername.trim().length < 3) {
      setErrorMessage('Username/Email must be at least 3 characters.');
      return;
    }

    if (regPassword.length < 4) {
      setErrorMessage('Please assign a secure password of at least 4 chars.');
      return;
    }

    const exists = registeredUsers.some(
      u => u.username.toLowerCase() === regUsername.trim().toLowerCase()
    );

    if (exists) {
      setErrorMessage('Account username is already occupied by another operator.');
      return;
    }

    const newUser: UserType = {
      id: `usr-${Math.random().toString(36).slice(2, 9)}`,
      username: regUsername.trim(),
      passwordHash: regPassword,
      agentName: regAgentName.trim() || 'Express Cash POS',
      terminalId: regTerminalId.trim() || 'EP-GEN',
      profileEmoji: regEmoji,
      createdAt: new Date().toISOString()
    };

    onRegisterUser(newUser);
    onLoginSuccess(newUser, false);
  };

  const handleTriggerDemo = () => {
    // Generate simulated demo account
    const demoUser: UserType = {
      id: 'usr-demo-sandbox',
      username: 'demo_operator',
      passwordHash: 'demo',
      agentName: 'Demo Agent (GTBank Express)',
      terminalId: 'EP-90822-X',
      profileEmoji: '🦁',
      createdAt: new Date().toISOString()
    };
    onLoginSuccess(demoUser, true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 select-none transition-colors duration-300">
      
      {/* Visual Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto h-12 w-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-550/20"
        >
          <Wallet className="w-6 h-6" />
        </motion.div>
        
        <h2 className="mt-6 text-2xl font-black text-slate-900 dark:text-white tracking-tight font-display">
          POS Profit Calculator
        </h2>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold font-sans">
          Smart Merchant Record Book & Fee Tracker
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 shadow-xl rounded-2xl border border-emerald-100/50 dark:border-slate-800/80 transition-all">
          
          {/* Custom selector slider */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6">
            <button
              onClick={() => {
                setActiveTab('login');
                setErrorMessage(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'login' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setActiveTab('signup');
                setErrorMessage(null);
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'signup' 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
              }`}
            >
              Create Operator
            </button>
          </div>

          {/* Errors feed block */}
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 p-3.5 bg-rose-50 border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/50 rounded-xl text-rose-700 dark:text-rose-400 text-xs font-bold flex items-start gap-2.5"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tab Content 1: Log In Form */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Operator Username
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ademola_pos"
                    value={loginUsername}
                    onChange={e => setLoginUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Security Passcode
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-705 text-white font-bold rounded-xl text-xs transition-all shadow-xs flex items-center justify-center gap-2 mt-2 cursor-pointer active:scale-98"
              >
                Explore Active Session
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Tab Content 2: Register New Operator */}
          {activeTab === 'signup' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Operator Username
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ademola_pos"
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Assign Passcode
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    placeholder="Create a strong password"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Business Name */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Business / POS Shop Name
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <UserCheck className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. Express Cash Point"
                    value={regAgentName}
                    onChange={e => setRegAgentName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Terminal serial code */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  Terminal Serial No.
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Terminal className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. EP-8228X"
                    value={regTerminalId}
                    onChange={e => setRegTerminalId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-805 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Select emoji Profile avatar */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                  Pick Profile Badge Icon
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-emerald-50">
                  {AVATAR_EMOJIS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setRegEmoji(emoji)}
                      className={`text-lg p-2 rounded-xl transition-all cursor-pointer ${
                        regEmoji === emoji 
                          ? 'bg-emerald-600 border-2 border-emerald-500 scale-110 text-white' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-705 text-white font-bold rounded-xl text-xs transition-all shadow-xs flex items-center justify-center gap-2 mt-2 cursor-pointer active:scale-98"
              >
                Register & Initialize Filebook
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick Demo Sandbox trigger */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mb-3">
              OR START QUICKLY
            </span>
            <button
              onClick={handleTriggerDemo}
              className="w-full py-2.5 border border-dashed border-emerald-300 dark:border-slate-700 hover:bg-emerald-500/5 dark:hover:bg-slate-800 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Demo Operator Sandbox
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
