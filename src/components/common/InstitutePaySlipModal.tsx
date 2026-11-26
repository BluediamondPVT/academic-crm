'use client';

import React, { useRef } from 'react';
import { Printer, X, CheckCircle2, Building, Calendar, Phone, Mail, User, ShieldCheck } from 'lucide-react';
import { InstituteRecord } from '@/app/(dashboard)/counselor/leads/types';

interface InstitutePaySlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: InstituteRecord;
  latestPayment?: any;
  payment?: any;
}

export default function InstitutePaySlipModal({
  isOpen,
  onClose,
  student,
  latestPayment,
  payment,
}: InstitutePaySlipModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !student) return null;

  const activePayment = latestPayment || payment || null;

  const fullName = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ');
  const receiptId = `REC-${(student._id || student.id || '00000').slice(-6).toUpperCase()}`;
  const totalFee = Number(student.courseFee) || 0;
  const totalPaid = Number(student.paidAmount) || 0;
  const remaining = Number(student.remainingAmount) || Math.max(0, totalFee - totalPaid);

  const paymentDate = activePayment?.date
    ? new Date(activePayment.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const nextDueDateFormatted = activePayment?.nextDueDate || student.nextDueDate
    ? new Date((activePayment?.nextDueDate || student.nextDueDate)!).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-150">
        {/* Top Controls Bar (Hidden during Print) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold text-slate-800">Student Fee Receipt / Pay Slip</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#112a46] hover:bg-[#1a3d66] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="overflow-y-auto p-6 md:p-8 space-y-6 text-slate-800" ref={receiptRef} id="printable-receipt">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-[#112a46] text-white flex items-center justify-center font-black text-sm">
                  BD
                </div>
                <div>
                  <h1 className="text-xl font-black text-[#112a46] tracking-tight leading-none">
                    BDIT INSTITUTE
                  </h1>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                    Technical Career & IT Certification Training
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-2 font-medium">
                Branch: <span className="font-bold text-slate-900">{student.branch || 'Main Center'}</span>
                {student.city ? ` • ${student.city}` : ''}
              </p>
            </div>

            <div className="sm:text-right">
              <span className="inline-block px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black rounded-lg uppercase tracking-wider mb-1">
                Official Fee Receipt
              </span>
              <p className="text-xs font-mono font-bold text-slate-700">{receiptId}</p>
              <p className="text-[11px] text-slate-500">Date: {paymentDate}</p>
            </div>
          </div>

          {/* Student & Course Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student Name</span>
              <span className="text-sm font-extrabold text-slate-900">{fullName}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contact Mobile</span>
              <span className="font-bold text-slate-800">{student.mobile}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Enrolled Course</span>
              <span className="font-bold text-indigo-700">{student.course}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Batch Timing</span>
              <span className="font-semibold text-slate-800">{student.batchTiming || 'Regular Batch'}</span>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div>
            <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
              Payment & Fee Details
            </h3>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="py-2 px-3 font-bold text-slate-600">Description</th>
                  <th className="py-2 px-3 font-bold text-slate-600">Mode / Ref</th>
                  <th className="py-2 px-3 font-bold text-slate-600 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Total Course Fee</td>
                  <td className="py-2.5 px-3 text-slate-500">—</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 text-right">
                    ₹{totalFee.toLocaleString('en-IN')}
                  </td>
                </tr>

                {activePayment && activePayment.amount > 0 && (
                  <tr className="bg-emerald-50/60 font-medium">
                    <td className="py-2.5 px-3 text-emerald-900">
                      Amount Paid (Receipt Installment)
                    </td>
                    <td className="py-2.5 px-3 text-emerald-800">
                      {activePayment.paymentMode} {activePayment.transactionId ? `(${activePayment.transactionId})` : ''}
                    </td>
                    <td className="py-2.5 px-3 font-black text-emerald-700 text-right">
                      ₹{activePayment.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}

                <tr>
                  <td className="py-2.5 px-3 text-slate-700">Cumulative Total Paid</td>
                  <td className="py-2.5 px-3 text-slate-500">All Installments</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800 text-right">
                    ₹{totalPaid.toLocaleString('en-IN')}
                  </td>
                </tr>

                <tr className="bg-slate-50 font-bold border-t-2 border-slate-400">
                  <td className="py-2.5 px-3 text-slate-900">Remaining Outstanding Fee</td>
                  <td className="py-2.5 px-3 text-rose-600 font-semibold text-[11px]">
                    {nextDueDateFormatted ? `Next Due: ${nextDueDateFormatted}` : (remaining === 0 ? 'Fully Paid' : 'Pending')}
                  </td>
                  <td className="py-2.5 px-3 font-black text-slate-900 text-right">
                    ₹{remaining.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Notes / Remarks */}
          {(activePayment?.remark || student.remark) && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-600 block mb-0.5">Counselor Notes / Remarks:</span>
              <p className="text-slate-700 italic">{latestPayment?.remark || student.remark}</p>
            </div>
          )}

          {/* Signatures */}
          <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <div className="border-b border-slate-400 h-10 w-48 mx-auto" />
              <span className="font-bold text-slate-700 mt-1 block">Student / Parent Signature</span>
            </div>

            <div>
              <div className="border-b border-slate-400 h-10 w-48 mx-auto flex items-end justify-center pb-1">
                <span className="text-[10px] font-bold text-indigo-700">
                  {student.counselorName || 'BDIT Admissions Office'}
                </span>
              </div>
              <span className="font-bold text-slate-700 mt-1 block">Authorized Counselor Signature &amp; Stamp</span>
            </div>
          </div>

          {/* Footer note */}
          <p className="text-[10px] text-center text-slate-400 pt-4 border-t border-slate-100">
            This is a computer generated receipt issued by BDIT Institute. Fees once paid are non-refundable.
          </p>
        </div>
      </div>
    </div>
  );
}
