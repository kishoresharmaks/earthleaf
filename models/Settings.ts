import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompanyProfile {
  name?: string;
  owner?: string;
  phone?: string;
  email?: string;
  address?: string;
  state?: string;
  gstin?: string;
  fssai?: string;
  iec?: string;
  manufacturing?: string;
  certifications?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  bankHolder?: string;
  upiId?: string;
  logoUrl?: string;
  signatureUrl?: string;
  certificateUrl?: string;
  certificateTitle?: string;
}

export interface ISettings extends Document {
  key: string;
  enableUPI: boolean;
  enableCOD: boolean;
  startingBillNumber?: number | null;
  billNumberPrefix?: string;
  useCustomStartingBillNumber?: boolean;
  startingBillNumberPadLength?: number;
  companyProfile?: ICompanyProfile;
  adminPasswordHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CompanyProfileSchema: Schema = new Schema(
  {
    name: { type: String, default: '' },
    owner: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    state: { type: String, default: '' },
    gstin: { type: String, default: '' },
    fssai: { type: String, default: '' },
    iec: { type: String, default: '' },
    manufacturing: { type: String, default: '' },
    certifications: { type: String, default: '' },
    bankName: { type: String, default: '' },
    bankAccountNo: { type: String, default: '' },
    bankIfsc: { type: String, default: '' },
    bankHolder: { type: String, default: '' },
    upiId: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    signatureUrl: { type: String, default: '' },
    certificateUrl: { type: String, default: '' },
    certificateTitle: { type: String, default: '' },
  },
  { _id: false }
);

const SettingsSchema: Schema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    enableUPI: { type: Boolean, default: true },
    enableCOD: { type: Boolean, default: true },
    startingBillNumber: { type: Number, default: null },
    billNumberPrefix: { type: String, default: 'INV-' },
    useCustomStartingBillNumber: { type: Boolean, default: false },
    startingBillNumberPadLength: { type: Number, default: 0 },
    companyProfile: { type: CompanyProfileSchema, default: () => ({}) },
    adminPasswordHash: { type: String, select: false, default: '' },
  },
  { timestamps: true }
);

const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
