import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISettings extends Document {
  key: string;
  enableUPI: boolean;
  enableCOD: boolean;
  adminPasswordHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema: Schema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    enableUPI: { type: Boolean, default: true },
    enableCOD: { type: Boolean, default: true },
    adminPasswordHash: { type: String, select: false, default: '' },
  },
  { timestamps: true }
);

const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
