import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGeneratedImage extends Document {
  userId: string;
  originalImageUrl?: string;
  resultImageUrl: string;
  fileName: string;
  fileSize: number;
  creditsUsed: number;
  transactionId: mongoose.Types.ObjectId;
  status: 'processing' | 'completed' | 'failed';
  errorMessage?: string;
  metadata?: {
    width?: number;
    height?: number;
    format?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const GeneratedImageSchema = new Schema<IGeneratedImage>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    originalImageUrl: {
      type: String,
    },
    resultImageUrl: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    creditsUsed: {
      type: Number,
      required: true,
      default: 1,
    },
    transactionId: {
      type: Schema.Types.ObjectId,
      ref: 'Transaction',
      required: true,
    },
    status: {
      type: String,
      enum: ['processing', 'completed', 'failed'],
      default: 'completed',
    },
    errorMessage: {
      type: String,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

GeneratedImageSchema.index({ userId: 1, createdAt: -1 });
GeneratedImageSchema.index({ status: 1 });

export const GeneratedImage: Model<IGeneratedImage> =
  mongoose.models.GeneratedImage ||
  mongoose.model<IGeneratedImage>('GeneratedImage', GeneratedImageSchema);
