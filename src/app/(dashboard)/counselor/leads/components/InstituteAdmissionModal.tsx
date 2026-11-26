'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  DollarSign,
  Calendar,
  CreditCard,
  Clock,
  Loader2,
  AlertCircle,
  FileText,
  Printer
} from 'lucide-react';
import { InstituteRecord } from '../types';

interface InstituteAdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  record?: InstituteRecord | null;
  student?: InstituteRecord | null;
  onAdmissionSuccess?: (updatedRecord: InstituteRecord, paymentInfo?: any) => void;
  onSuccess?: (updatedRecord: InstituteRecord, paymentInfo?: any) => void;
}

export default function InstituteAdmissionModal({
  isOpen,
  onClose,
  record,
  student,
  onAdmissionSuccess,
  onSuccess,
}: InstituteAdmissionModalProps) {
  const activeRecord = record || student || null;
  const handleSuccess = onAdmissionSuccess || onSuccess || (() => {});

  const [courseFee, setCourseFee] = useState<string>(activeRecord?.courseFee ? String(activeRecord.courseFee) : '');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<string>('UPI');
  const [transactionId, setTransactionId] = useState<string>('');
  const [batchTiming, setBatchTiming] = useState<string>('Morning (10:00 AM - 12:00 PM)');
  const [nextDueDate, setNextDueDate] = useState<string>('');
  const [remark, setRemark] = useState<string>('Enrolled in BDIT Institute. First installment received.');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen || !activeRecord) return null;

  const totalFeeNum = Number(courseFee) || 0;
  const paidNowNum = Number(amountPaid) || 0;
  const remainingFee = Math.max(0, totalFeeNum - paidNowNum);
  const fullName = [activeRecord.firstName, activeRecord.middleName, activeRecord.lastName].filter(Boolean).join(' ');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (totalFeeNum <= 0) {
      setError('Please enter a valid Total Course Fee.');
      return;
    }

    if (paidNowNum < 0) {
      setError('Paid amount cannot be negative.');
      return;
    }

    if (paidNowNum > totalFeeNum) {
      setError('Paid amount cannot exceed total course fee.');
      return;
    }

    if (remainingFee > 0 && !nextDueDate) {
      setError('Please specify the Next Due Date for the remaining balance.');
      return;
    }

    setLoading(true);

    try {
      const studentId = activeRecord._id || activeRecord.id;
      const paymentPayload = {
        amount: paidNowNum,
        paymentMode,
        transactionId: transactionId.trim(),
        paymentType: paidNowNum >= totalFeeNum ? 'Full Payment' : 'Installment',
        nextDueDate: remainingFee > 0 && nextDueDate ? new Date(nextDueDate) : undefined,
        remark: remark.trim(),
        date: new Date(),
      };

      const res = await fetch(`/api/institute/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Admission',
          courseFee: totalFeeNum,
          batchTiming,
          nextDueDate: remainingFee > 0 && nextDueDate ? new Date(nextDueDate) : null,
          remark: remark.trim(),
          paymentTransaction: paidNowNum > 0 ? paymentPayload : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to complete admission.');
      }

      const updatedStudent: InstituteRecord = await res.json();
      handleSuccess(updatedStudent, paidNowNum > 0 ? paymentPayload : undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred while confirming admission.');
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
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">Convert to Admission</h2>
              <p className="text-xs text-slate-300">Enroll student &amp; record initial fee installment</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Student Summary Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-900">{fullName}</span>
            <span className="text-slate-400 mx-1.5">•</span>
            <span className="text-slate-600">{activeRecord.mobile}</span>
          </div>
          <span className="px-2 py-0.5 rounded-md font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 text-[11px]">
            {activeRecord.course}
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Fee Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Total Course Fee (₹) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={courseFee}
                  onChange={(e) => setCourseFee(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Amount Paid Now (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-emerald-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Remaining Fee Banner */}
          <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">Balance Remaining:</span>
            <span className={`font-black text-sm ${remainingFee > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
              ₹{remainingFee.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Payment Mode & Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer"
              >
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Cash">Cash at Center</option>
                <option value="Bank Transfer">Bank Transfer / NEFT</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Transaction ID / Ref <span className="text-slate-400 text-[10px]">(Optional)</span>
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="UTR / Cheque No."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
          </div>

          {/* Batch Timing */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              <span>Assigned Batch Timing</span>
            </label>
            <select
              value={batchTiming}
              onChange={(e) => setBatchTiming(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer"
            >
              <option value="Morning (10:00 AM - 12:00 PM)">Morning (10:00 AM - 12:00 PM)</option>
              <option value="Afternoon (02:00 PM - 04:00 PM)">Afternoon (02:00 PM - 04:00 PM)</option>
              <option value="Evening (06:00 PM - 08:00 PM)">Evening (06:00 PM - 08:00 PM)</option>
              <option value="Weekend Fast-Track (Sat - Sun)">Weekend Fast-Track (Sat - Sun)</option>
            </select>
          </div>

          {/* Next Due Date (Visible if remaining fee > 0) */}
          {remainingFee > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-amber-600" />
                <span>Next Installment Due Date <span className="text-red-500">*</span></span>
              </label>
              <input
                type="date"
                required={remainingFee > 0}
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
          )}

          {/* Remarks */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Counselor Admission Notes</label>
            <textarea
              rows={2}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Add admission remark or terms discussed..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-150 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Confirm Admission &amp; Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
