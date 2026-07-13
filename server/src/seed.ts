import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db';
import { User } from './models/User';
import { DocumentModel } from './models/Document';

export const seedDatabase = async (): Promise<void> => {
  await Promise.all([User.deleteMany({}), DocumentModel.deleteMany({})]);

  const admin = await User.create({
    name: 'System Admin',
    email: 'admin@docvault.com',
    password: await bcrypt.hash('admin123', 12),
    role: 'admin',
  });

  const officer = await User.create({
    name: 'Sarah Compliance',
    email: 'officer@docvault.com',
    password: await bcrypt.hash('officer123', 12),
    role: 'compliance_officer',
  });

  const client = await User.create({
    name: 'Raj Patel',
    email: 'client@acmecorp.com',
    password: await bcrypt.hash('client123', 12),
    role: 'client',
    company: 'Acme Corp',
  });

  await DocumentModel.insertMany([
    {
      title: 'Certificate of Incorporation',
      description: 'Company registration certificate for Acme Corp',
      category: 'company_registration',
      status: 'approved',
      fileName: 'incorporation-cert.pdf',
      fileSize: 245000,
      mimeType: 'application/pdf',
      uploadedBy: client._id,
      reviewedBy: officer._id,
      company: 'Acme Corp',
      expiryDate: new Date(Date.now() + 365 * 86400000),
    },
    {
      title: 'Trade License 2025',
      description: 'Annual trade license renewal',
      category: 'license',
      status: 'under_review',
      fileName: 'trade-license-2025.pdf',
      fileSize: 180000,
      mimeType: 'application/pdf',
      uploadedBy: client._id,
      company: 'Acme Corp',
      expiryDate: new Date(Date.now() + 60 * 86400000),
    },
    {
      title: 'Director KYC - Passport',
      description: 'Passport copy for KYC verification',
      category: 'kyc',
      status: 'pending',
      fileName: 'director-passport.pdf',
      fileSize: 520000,
      mimeType: 'application/pdf',
      uploadedBy: client._id,
      company: 'Acme Corp',
    },
    {
      title: 'AML Compliance Report Q1',
      description: 'Quarterly anti-money laundering compliance report',
      category: 'compliance',
      status: 'approved',
      fileName: 'aml-q1-2025.pdf',
      fileSize: 890000,
      mimeType: 'application/pdf',
      uploadedBy: client._id,
      reviewedBy: officer._id,
      company: 'Acme Corp',
    },
    {
      title: 'Expired Business Permit',
      description: 'Previous year business permit - needs renewal',
      category: 'license',
      status: 'expired',
      fileName: 'business-permit-2024.pdf',
      fileSize: 150000,
      mimeType: 'application/pdf',
      uploadedBy: client._id,
      reviewedBy: admin._id,
      company: 'Acme Corp',
      expiryDate: new Date(Date.now() - 30 * 86400000),
    },
  ]);

  console.log('Seed complete!');
  console.log('Admin: admin@docvault.com / admin123');
  console.log('Officer: officer@docvault.com / officer123');
  console.log('Client: client@acmecorp.com / client123');
};

if (require.main === module) {
  const seed = async () => {
    await connectDB();
    await seedDatabase();
    process.exit(0);
  };
  seed().catch(console.error);
}
