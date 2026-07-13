import mongoose, { Document, Schema, Types } from 'mongoose';

export type DocCategory = 'company_registration' | 'license' | 'kyc' | 'compliance' | 'other';
export type DocStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'expired';

export interface IDocument extends Document {
  title: string;
  description: string;
  category: DocCategory;
  status: DocStatus;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: Types.ObjectId;
  reviewedBy?: Types.ObjectId;
  company: string;
  expiryDate?: Date;
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['company_registration', 'license', 'kyc', 'compliance', 'other'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected', 'expired'],
      default: 'pending',
    },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    company: { type: String, required: true, trim: true },
    expiryDate: { type: Date },
    reviewNotes: { type: String },
  },
  { timestamps: true }
);

documentSchema.index({ category: 1, status: 1 });
documentSchema.index({ company: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ expiryDate: 1 });

export const DocumentModel = mongoose.model<IDocument>('Document', documentSchema);
