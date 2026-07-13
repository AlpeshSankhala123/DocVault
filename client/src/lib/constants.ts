export const statusConfig: Record<string, { bg: string; border: string; label: string }> = {
  pending: { bg: 'bg-amber-50 text-amber-800', border: 'border-amber-400', label: 'Pending' },
  under_review: { bg: 'bg-blue-50 text-blue-800', border: 'border-blue-400', label: 'Under Review' },
  approved: { bg: 'bg-emerald-50 text-emerald-800', border: 'border-emerald-400', label: 'Approved' },
  rejected: { bg: 'bg-red-50 text-red-800', border: 'border-red-400', label: 'Rejected' },
  expired: { bg: 'bg-stone-100 text-stone-600', border: 'border-stone-400', label: 'Expired' },
};

export const categoryLabels: Record<string, string> = {
  company_registration: 'Registration',
  license: 'License',
  kyc: 'KYC',
  compliance: 'Compliance',
  other: 'Other',
};

export const categoryIcon: Record<string, string> = {
  company_registration: '🏢',
  license: '📜',
  kyc: '🪪',
  compliance: '⚖️',
  other: '📄',
};
