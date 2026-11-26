'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  DollarSign,
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Receipt
} from 'lucide-react';
import { InstituteRecord } from '../types';

interface InstituteInstallmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: InstituteRecord | null;
  onSuccess: (updatedStudent: InstituteRecord, paymentPayload: any) => void;
}

export default function InstituteInstallmentModal({
  isOpen,
  onClose,
  student,
  onSuccess,
}: InstituteInstallmentModalProps) {
  const [amount, setAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<string>('UPI');
  const [transactionId, setTransactionId] = useState<string>('');
  const [nextDueDate, setNextDueDate] = useState<string>('');
  const [remark, setRemark] = useState<string>('Second installment received.');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const totalFee = Number(student?.courseFee) || 0;
  const currentPaid = Number(student?.paidAmount) || 0;
  const currentBalance = Number(student?.remainingAmount ?? Math.max(0, totalFee - currentPaid));

  useEffect(() => {
    if (student && isOpen) {
      // Pre-fill amount with remaining balance by default
      setAmount(currentBalance > 0 ? String(currentBalance) : '');
      const paymentCount = Array.isArray(student.payments) ? student.payments.length + 1 : 2;
      const ordinal = paymentCount === 2 ? 'Second' : paymentCount === 3 ? 'Third' : `${paymentCount}th`;
      setRemark(`${ordinal} installment payment received.`);
      setError('');
    }
  }, [student, isOpen, currentBalance]);

  if (!isOpen || !student) return null;

  const fullName = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ');
  const payingNum = Number(amount) || 0;
  const newBalance = Math.max(0, currentBalance - payingNum);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (payingNum <= 0) {
      setError('Please enter a valid installment amount greater than 0.');
      return;
    }

    if (payingNum > currentBalance) {
      setError(`Installment amount cannot exceed current outstanding balance (₹${currentBalance.toLocaleString('en-IN')}).`);
      return;
    }

    if (newBalance > 0 && !nextDueDate) {
      setError('Please specify the Next Due Date for the remaining balance.');
      return;
    }

    setLoading(true);

    try {
      const studentId = student._id || student.id;
      const paymentPayload = {
        amount: payingNum,
        paymentMode,
        transactionId: transactionId.trim(),
        paymentType: newBalance === 0 ? 'Full Settlement' : 'Installment',
        nextDueDate: newBalance > 0 && nextDueDate ? new Date(nextDueDate) : undefined,
        remark: remark.trim(),
        date: new Date(),
      };

      const res = await fetch(`/api/institute/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentTransaction: paymentPayload,
          nextDueDate: newBalance > 0 && nextDueDate ? new Date(nextDueDate) : null,
          remark: remark.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to record installment payment.');
      }

      const updatedStudent: InstituteRecord = await res.json();
      onSuccess(updatedStudent, paymentPayload);
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#112a46] to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">Record Fee Installment</h2>
              <p className="text-[11px] text-slate-300">
                Collect next installment & generate payment receipt
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Student & Ledger Summary */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-slate-900 text-sm">{fullName}</span>
            <span className="px-2 py-0.5 rounded-md font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 text-[11px]">
              {student.course}
            </span>
          </div>

          {/* Ledger Cards */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="p-2 bg-white rounded-lg border border-slate-200">
              <span className="text-[9px] uppercase font-bold text-gray-400 block">Total Fee</span>
              <span className="font-bold text-slate-800 text-xs">₹{totalFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2 bg-emerald-50/70 rounded-lg border border-emerald-200">
              <span className="text-[9px] uppercase font-bold text-emerald-700 block">Paid So Far</span>
              <span className="font-bold text-emerald-700 text-xs">₹{currentPaid.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2 bg-amber-50/70 rounded-lg border border-amber-200">
              <span className="text-[9px] uppercase font-bold text-amber-700 block">Current Balance</span>
              <span className="font-bold text-amber-700 text-xs">₹{currentBalance.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Amount Paying Now */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Installment Amount Paying Now (₹) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">₹</span>
              <input
                type="number"
                required
                min="1"
                max={currentBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter installment amount"
                className="w-full pl-8 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex justify-between items-center mt-1 text-[11px]">
              <span className="text-gray-400">Max payable: ₹{currentBalance.toLocaleString('en-IN')}</span>
              {payingNum > 0 && (
                <span className={`font-bold ${newBalance === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  Remaining After Payment: ₹{newBalance.toLocaleString('en-IN')}
                  {newBalance === 0 && ' (Full Paid)'}
                </span>
              )}
            </div>
          </div>

          {/* Payment Mode & Transaction ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Mode <span className="text-red-500">*</span>
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Cash">Cash at Center</option>
                <option value="Bank Transfer">Bank Transfer / NEFT / IMPS</option>
                <option value="Cheque">Cheque</option>
                <option value="Card">Debit / Credit Card</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction / Reference ID
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. UPI Ref / UTR / Cash receipt"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Next Due Date (if balance remaining) */}
          {newBalance > 0 && (
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl">
              <label className="block text-xs font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-amber-700" />
                Next Installment Due Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-amber-300 rounded-lg text-xs font-semibold text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-[10px] text-amber-700 mt-1 block">
                Balance of ₹{newBalance.toLocaleString('en-IN')} will remain due on this date.
              </span>
            </div>
          )}

          {/* Remark / Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Remark / Receipt Note
            </label>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="e.g. 2nd installment paid by student"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <Receipt className="h-3.5 w-3.5" />
                  <span>Record Payment & Print Pay Slip</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}