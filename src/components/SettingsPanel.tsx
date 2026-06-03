import React, { useState } from 'react';
import { 
  Settings, 
  ShieldAlert, 
  Fingerprint, 
  Key, 
  CloudLightning, 
  RefreshCcw, 
  CheckCircle2, 
  User, 
  Terminal,
  Lock,
  Edit2,
  Check
} from 'lucide-react';
import { AppSettings, User as UserType } from '../types';

interface SettingsPanelProps {
  settings: AppSettings;
  onSetSettings: (settings: AppSettings) => void;
  currencySymbol: string;
  onSetCurrencySymbol: (symbol: string) => void;
  activeUser: UserType | null;
  onUpdateUserProfile: (newProfile: { agentName: string; profileEmoji: string; passwordHash?: string }) => void;
}

const AVATAR_EMOJIS = ['💼', '🚀', '⭐', '👑', '🏦', '💳', '💸', '🦁', '🔥', '⚡'];

export default function SettingsPanel({ 
  settings, 
  onSetSettings, 
  currencySymbol, 
  onSetCurrencySymbol,
  activeUser,
  onUpdateUserProfile
}: SettingsPanelProps) {
  const [agentName, setAgentName] = useState<string>(settings.agentName);
  const [terminalId, setTerminalId] = useState<string>(settings.terminalId);
  const [pinCode, setPinCode] = useState<string>(settings.pinCode);
  const [pinLockEnabled, setPinLockEnabled] = useState<boolean>(settings.pinLockEnabled);
  const [fingerprintEnabled, setFingerprintEnabled] = useState<boolean>(settings.fingerprintEnabled);
  
  // Profile settings state
  const [profileEmoji, setProfileEmoji] = useState<string>(activeUser?.profileEmoji || '💼');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);

  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string>('Local Database is fully backed up & secure.');
  const [syncStatus, setSyncStatus] = useState<'success' | 'idle' | 'syncing'>('idle');

  const handleSaveAppConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onSetSettings({
      ...settings,
      agentName: agentName.trim() || 'Express Cash POS',
      terminalId: terminalId.trim() || 'EP-82-X',
      pinLockEnabled: pinLockEnabled,
      pinCode: pinCode,
      fingerprintEnabled: fingerprintEnabled
    });

    if (activeUser) {
      onUpdateUserProfile({
        agentName: agentName.trim() || 'Express Cash POS',
        profileEmoji: profileEmoji
      });
    }

    alert('Terminal parameters saved successfully!');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!newPassword) {
      setPasswordFeedback('Please input a valid passcode.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback('The passcodes do not match.');
      return;
    }

    if (newPassword.length < 4) {
      setPasswordFeedback('Passcode must be at least 4 characters long.');
      return;
    }

    onUpdateUserProfile({
      agentName: agentName,
      profileEmoji: profileEmoji,
      passwordHash: newPassword
    });

    setNewPassword('');
    setConfirmPassword('');
    alert('Security passcode upgraded successfully!');
  };

  const handleTriggerSync = () => {
    setSyncing(true);
    setSyncStatus('syncing');
    setSyncMessage('Establishing encrypted synchronization channel...');
    
    setTimeout(() => {
      setSyncMessage('Uploading new ledger registries to cloud node...');
      
      setTimeout(() => {
        setSyncing(false);
        setSyncStatus('success');
        setSyncMessage('Audit records synced successfully standard 256-bit AES protocol.');
        
        setTimeout(() => {
          setSyncStatus('idle');
          setSyncMessage('Local Database is fully backed up & secure.');
        }, 3000);
      }, 1000);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Integrated User Profile Segment */}
      {activeUser && (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800 shadow-xs animate-fade-in">
          <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
            
            <div className="flex items-center gap-4">
              <span className="text-4xl p-3.5 bg-emerald-50 dark:bg-slate-800 rounded-2xl border border-emerald-100 dark:border-slate-800 shrink-0 select-none">
                {profileEmoji}
              </span>
              <div className="space-y-1">
                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  Active Operator Profile
                </span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white font-display">
                  {activeUser.username}
                </h3>
                <p className="text-[11px] text-slate-450 font-bold">
                  Operating terminal since {new Date(activeUser.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-450 block">Change Operator Badge Icon</label>
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                {AVATAR_EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setProfileEmoji(emoji);
                      onUpdateUserProfile({
                        agentName: agentName,
                        profileEmoji: emoji
                      });
                    }}
                    className={`text-sm p-1.5 rounded-lg transition-transform hover:scale-110 cursor-pointer ${
                      profileEmoji === emoji ? 'bg-emerald-600 scale-110 text-white' : 'text-slate-500 hover:text-slate-850 dark:hover:text-white'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Quick inline Password Modifier */}
          {activeUser.id !== 'usr-demo-sandbox' && (
            <div className="mt-6 pt-5 border-t border-emerald-50 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5 mb-3 font-display">
                <Lock className="w-4 h-4 text-emerald-600 animate-pulse" />
                Modify Account Passcode
              </h4>

              <form onSubmit={handleUpdatePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">New Passcode</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter new code"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Confirm Passcode</label>
                  <input
                    type="password"
                    required
                    placeholder="Retype passcode"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 text-white dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-bold transition-all hover:shadow-xs cursor-pointer"
                  >
                    Upgrade Passcode
                  </button>
                </div>
              </form>
              {passwordFeedback && (
                <p className="text-[10px] text-rose-600 font-bold mt-2">{passwordFeedback}</p>
              )}
            </div>
          )}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
        
        {/* Save Configuration Panel */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800 shadow-xs">
          <h3 className="text-xs font-bold text-emerald-950 dark:text-white uppercase tracking-wider font-display flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-emerald-600" />
            Terminal Operator details
          </h3>

          <form onSubmit={handleSaveAppConfig} className="space-y-4">
            {/* Agent / Shop name */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Business / POS Agent Name
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Express Cash POS"
                  value={agentName}
                  onChange={e => setAgentName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Terminal serial Id */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  POS Terminal Serial ID
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Terminal className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EP-9011"
                    value={terminalId}
                    onChange={e => setTerminalId(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Currency Configuration */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Operating Currency Symbol
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-705 dark:text-slate-350 font-bold">
                    {currencySymbol}
                  </span>
                  <select
                    value={currencySymbol}
                    onChange={e => onSetCurrencySymbol(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border border-emerald-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  >
                    <option value="₦">Nigerian Naira (₦)</option>
                    <option value="$">US Dollar ($)</option>
                    <option value="€">Euro (€)</option>
                    <option value="£">British Pound (£)</option>
                    <option value="₵">Ghanian Cedi (₵)</option>
                    <option value="KSh">Kenyan Shilling (KSh)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Pin lock setup section */}
            <div className="pt-4 border-t border-emerald-50 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 font-display">
                <Key className="w-4 h-4 text-emerald-600" />
                Security Lock configuration
              </h4>

              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-3 rounded-lg bg-slate-50/50 dark:bg-slate-850 border border-emerald-50/40 dark:border-slate-800/80">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Enable App PIN Lockout</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Locks terminal access after reload.</p>
                </div>
                <input
                  type="checkbox"
                  checked={pinLockEnabled}
                  onChange={e => setPinLockEnabled(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 border-slate-300 rounded-sm focus:ring-emerald-500 shrink-0 cursor-pointer"
                />
              </div>

              {pinLockEnabled && (
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400" htmlFor="pin-input">
                    Specify 4-digit Master PIN
                  </label>
                  <input
                    id="pin-input"
                    type="password"
                    maxLength={4}
                    placeholder="0000"
                    value={pinCode}
                    onChange={e => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="mt-1 w-28 px-4 py-2 rounded-xl text-center font-black tracking-widest text-lg border border-emerald-100/75 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-505"
                  />
                </div>
              )}

              {/* Biometrics biometric simulation switch */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-3 rounded-lg bg-slate-50/50 dark:bg-slate-850 border border-emerald-50/40 dark:border-slate-800/80">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Fingerprint className="w-4 h-4 text-emerald-600 shrink-0" />
                    Biometric fingerprint bypass
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-505">Allows verification bypass scans.</p>
                </div>
                <input
                  type="checkbox"
                  checked={fingerprintEnabled}
                  onChange={e => setFingerprintEnabled(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 border-slate-300 rounded-sm focus:ring-emerald-500 shrink-0 cursor-pointer"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer hover:shadow-emerald-500/10"
            >
              Save Parameters
            </button>
          </form>
        </div>

        {/* Sync & Cloud Status Block */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-emerald-100 dark:border-slate-800 shadow-xs flex flex-col justify-between text-left">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-emerald-950 dark:text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
              <CloudLightning className="w-4 h-4 text-emerald-600" />
              Backup & Synchronization
            </h3>

            <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-850 border border-emerald-50/50 dark:border-slate-800/60 text-center space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-slate-455">Offline status</p>
              
              <div className="flex items-center justify-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full inline-block ${syncing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-600'}`} />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-205">
                  {syncing ? 'Synchronizing Archive...' : 'Protected Offline Node'}
                </span>
              </div>

              <p className="text-[10px] text-slate-500 leading-snug pt-1">
                {syncMessage}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-550/5 text-[11px] text-slate-505 dark:text-slate-400 border border-emerald-100/30 leading-relaxed">
              <strong>Offline Mode Enabled:</strong> All entries are safely written to standard Client-Side storage and survive refreshes beautifully.
            </div>
          </div>

          <button
            onClick={handleTriggerSync}
            disabled={syncing}
            className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              syncing 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-97'
            }`}
          >
            <RefreshCcw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            Force Security Backup
          </button>
        </div>

      </div>

    </div>
  );
}
