import mongoose, { Schema, Document } from 'mongoose';

export interface ICallLog extends Document {
  counselorId: mongoose.Types.ObjectId;
  counselorName?: string;
  counselorRole?: string;
  leadId?: string;
  leadName?: string;
  phoneNumber: string;
  track: 'institute' | 'academic';
  calledAt: Date;
}

const CallLogSchema = new Schema<ICallLog>(
  {
    counselorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    counselorName: { type: String },
    counselorRole: { type: String },
    leadId: { type: String },
    leadName: { type: String },
    phoneNumber: { type: String, required: true, index: true },
    track: {
      type: String,
      enum: ['institute', 'academic'],
      default: 'institute',
    },
    calledAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.CallLog ||
  mongoose.model<ICallLog>('CallLog', CallLogSchema);
