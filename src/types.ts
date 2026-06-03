/**
 * TypeScript definitions for the POS Profit Calculator.
 */

export type TransactionType = 'Withdrawal' | 'Deposit' | 'Transfer' | 'Airtime' | 'Data' | 'Bill Payment';

export interface Transaction {
  id: string;
  date: string; // ISO string representing transaction time
  type: TransactionType;
  amount: number;
  charge: number;      // Charge collected from customer
  commission: number;  // Commission earned
  notes?: string;
  customerName?: string;
}

export type ExpenseCategory = 'Electricity' | 'Rent' | 'Staff Salary' | 'Network Charges' | 'Cash Transportation' | 'Other Expenses';

export interface Expense {
  id: string;
  date: string; // ISO string
  category: ExpenseCategory;
  amount: number;
  description: string;
}

export interface Repayment {
  id: string;
  date: string;
  amount: number;
  notes?: string;
}

export interface Debtor {
  id: string;
  customerName: string;
  phoneNumber: string;
  amountOwed: number;
  amountPaid: number; // Sum of repayments
  repayments: Repayment[];
  notes?: string;
}

export interface AppSettings {
  pinLockEnabled: boolean;
  pinCode: string; // 4-digit code e.g. "1234"
  fingerprintEnabled: boolean;
  offlineSyncEnabled: boolean;
  agentName: string;
  terminalId: string;
  currencySymbol: string; // e.g. "₦" or "$" or "₵" - defaults to Naira "₦" as POS agents are heavily popular in Nigeria & West Africa, but customizable!
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
}

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  agentName: string;
  terminalId: string;
  profileEmoji: string;
  createdAt: string;
}

