import { Transaction, Expense, Debtor, AppNotification, AppSettings } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  pinLockEnabled: false,
  pinCode: '',
  fingerprintEnabled: false,
  offlineSyncEnabled: true,
  agentName: 'Express Cash POS',
  terminalId: 'EP-90822-X',
  currencySymbol: '₦', // Naira is standard for POS operators but can be changed in settings
};

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    date: '2026-06-03T10:15:00Z',
    type: 'Withdrawal',
    amount: 10000,
    charge: 100,
    commission: 15,
    customerName: 'Chidi Opara',
    notes: 'Withdrawal via Access Bank Debit Card',
  },
  {
    id: 'tx-2',
    date: '2026-06-03T11:30:00Z',
    type: 'Deposit',
    amount: 25000,
    charge: 150,
    commission: 25,
    customerName: 'Aisha Musa',
    notes: 'Cash deposit to GTBank Account',
  },
  {
    id: 'tx-3',
    date: '2026-06-02T14:45:00Z',
    type: 'Transfer',
    amount: 50000,
    charge: 350,
    commission: 40,
    customerName: 'John Doe',
    notes: 'Instant bank transfer to Kuda Microfinance Bank',
  },
  {
    id: 'tx-4',
    date: '2026-06-02T16:20:00Z',
    type: 'Airtime',
    amount: 2000,
    charge: 0,
    commission: 60, // 3% commission on MTN Airtime
    customerName: 'Precious Aliyu',
    notes: 'MTN Airtime purchase - VtU',
  },
  {
    id: 'tx-5',
    date: '2026-06-01T09:05:00Z',
    type: 'Data',
    amount: 3500,
    charge: 50,
    commission: 105, // 3% commission on Airtel data
    customerName: 'Emeka Nwosu',
    notes: 'Airtel 10GB Data Plan',
  },
  {
    id: 'tx-6',
    date: '2026-06-01T12:00:00Z',
    type: 'Bill Payment',
    amount: 15000,
    charge: 200,
    commission: 50,
    customerName: 'Comfort Williams',
    notes: 'EKEDC Electricity Bill payment',
  },
];

export const SEED_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    date: '2026-06-03T08:30:00Z',
    category: 'Cash Transportation',
    amount: 1500,
    description: 'Bike fare to/from bank to withdraw physical cash reserves',
  },
  {
    id: 'exp-2',
    date: '2026-06-02T10:00:00Z',
    category: 'Network Charges',
    amount: 500,
    description: 'Daily mobile router internet subscription',
  },
  {
    id: 'exp-3',
    date: '2026-06-01T17:00:00Z',
    category: 'Electricity',
    amount: 4000,
    description: 'Generator fuel support for power outage',
  },
  {
    id: 'exp-4',
    date: '2026-05-28T12:00:00Z',
    category: 'Rent',
    amount: 12000,
    description: 'Weekly contribution towards shop space tenure rental',
  },
];

export const SEED_DEBTORS: Debtor[] = [
  {
    id: 'debt-1',
    customerName: 'Seyi Babajide',
    phoneNumber: '08031234567',
    amountOwed: 5000,
    amountPaid: 2000,
    notes: 'Short of physical cash during high-volume withdrawal',
    repayments: [
      {
        id: 'rep-1-1',
        date: '2026-06-02T16:00:00Z',
        amount: 2000,
        notes: 'Paid back partial balance via clean cash transfer',
      },
    ],
  },
  {
    id: 'debt-2',
    customerName: 'Halima Ibrahim',
    phoneNumber: '08129876543',
    amountOwed: 3500,
    amountPaid: 0,
    notes: 'Customer promised to pay when bank app networks are resolved',
    repayments: [],
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Daily Profit Earned',
    message: 'Awesome performance! Yesterday you made an estimated net profit of ₦1,250. Keep expanding!',
    timestamp: '2026-06-03T07:00:00Z',
    type: 'success',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Rent Reminder',
    message: 'Friendly alert: Weekly shop space rent contribution is due. Keep track in your expense tab.',
    timestamp: '2026-06-02T08:00:00Z',
    type: 'warning',
    read: true,
  },
];
