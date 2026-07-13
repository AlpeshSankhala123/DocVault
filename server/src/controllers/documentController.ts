import { Response } from 'express';
import { DocumentModel } from '../models/Document';
import { AuthRequest } from '../middleware/auth';

export const getDocuments = async (req: AuthRequest, res: Response): Promise<void> => {
  const { category, status, search } = req.query;
  const filter: Record<string, unknown> = {};

  if (req.user?.role === 'client') filter.company = req.user.company;
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];
  }

  const docs = await DocumentModel.find(filter)
    .populate('uploadedBy', 'name email')
    .populate('reviewedBy', 'name')
    .sort({ updatedAt: -1 });

  res.json(docs);
};

export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  const match: Record<string, unknown> = req.user?.role === 'client' ? { company: req.user.company } : {};

  const [byStatus, byCategory, expiringSoon, pendingReview] = await Promise.all([
    DocumentModel.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    DocumentModel.aggregate([{ $match: match }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    DocumentModel.countDocuments({
      ...match,
      expiryDate: { $lte: new Date(Date.now() + 30 * 86400000), $gte: new Date() },
      status: 'approved',
    }),
    DocumentModel.countDocuments({ ...match, status: { $in: ['pending', 'under_review'] } }),
  ]);

  res.json({ byStatus, byCategory, expiringSoon, pendingReview });
};

export const uploadDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'File is required. Use PDF, DOC, DOCX, PNG, or JPG under 10MB.' });
      return;
    }

    const title = req.body.title?.trim();
    const company = (req.body.company || req.user?.company)?.trim();

    if (!title) {
      res.status(400).json({ message: 'Document title is required' });
      return;
    }
    if (!company) {
      res.status(400).json({ message: 'Company name is required' });
      return;
    }

    const doc = await DocumentModel.create({
      title,
      description: req.body.description || '',
      category: req.body.category || 'other',
      company,
      expiryDate: req.body.expiryDate || undefined,
      fileName: req.file.filename,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user?.id,
      status: 'pending',
    });

    const populated = await doc.populate('uploadedBy', 'name email');
    res.status(201).json(populated);
  } catch {
    res.status(500).json({ message: 'Failed to upload document' });
  }
};

export const getReports = async (req: AuthRequest, res: Response): Promise<void> => {
  const match: Record<string, unknown> = req.user?.role === 'client' ? { company: req.user.company } : {};
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    byStatus,
    byCategory,
    totalDocuments,
    uploadsThisMonth,
    approvedThisMonth,
    reviewedDocs,
    topCompanies,
    monthlyUploads,
  ] = await Promise.all([
    DocumentModel.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    DocumentModel.aggregate([{ $match: match }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    DocumentModel.countDocuments(match),
    DocumentModel.countDocuments({ ...match, createdAt: { $gte: monthStart } }),
    DocumentModel.countDocuments({ ...match, status: 'approved', updatedAt: { $gte: monthStart } }),
    DocumentModel.find({ ...match, reviewedBy: { $exists: true } }).select('createdAt updatedAt status'),
    req.user?.role === 'client'
      ? Promise.resolve([])
      : DocumentModel.aggregate([
          { $match: match },
          { $group: { _id: '$company', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
        ]),
    DocumentModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]),
  ]);

  const statusMap = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  const approved = statusMap.approved || 0;
  const rejected = statusMap.rejected || 0;
  const reviewedCount = approved + rejected;
  const approvalRate = reviewedCount ? Math.round((approved / reviewedCount) * 100) : 0;

  const avgReviewDays = reviewedDocs.length
    ? Math.round(
        reviewedDocs.reduce((sum, doc) => {
          const days = (doc.updatedAt.getTime() - doc.createdAt.getTime()) / 86400000;
          return sum + days;
        }, 0) / reviewedDocs.length
      )
    : 0;

  res.json({
    summary: {
      totalDocuments,
      uploadsThisMonth,
      approvedThisMonth,
      approvalRate,
      avgReviewDays,
      pending: (statusMap.pending || 0) + (statusMap.under_review || 0),
      approved,
      rejected,
      expired: statusMap.expired || 0,
    },
    byStatus,
    byCategory,
    topCompanies,
    monthlyUploads,
  });
};

export const getAlerts = async (req: AuthRequest, res: Response): Promise<void> => {
  const match: Record<string, unknown> = req.user?.role === 'client' ? { company: req.user.company } : {};
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 86400000);
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const [expiringSoon, expired, pendingReview, recentlyRejected] = await Promise.all([
    DocumentModel.find({
      ...match,
      status: 'approved',
      expiryDate: { $gte: now, $lte: in30Days },
    })
      .sort({ expiryDate: 1 })
      .select('title company category expiryDate status')
      .limit(10),
    DocumentModel.find({
      ...match,
      $or: [
        { status: 'expired' },
        { expiryDate: { $lt: now }, status: { $ne: 'rejected' } },
      ],
    })
      .sort({ expiryDate: 1 })
      .select('title company category expiryDate status')
      .limit(10),
    DocumentModel.find({
      ...match,
      status: { $in: ['pending', 'under_review'] },
      createdAt: { $lte: weekAgo },
    })
      .sort({ createdAt: 1 })
      .select('title company category status createdAt')
      .limit(10),
    DocumentModel.find({ ...match, status: 'rejected', updatedAt: { $gte: weekAgo } })
      .sort({ updatedAt: -1 })
      .select('title company category status updatedAt reviewNotes')
      .limit(10),
  ]);

  const mapDaysLeft = (expiryDate?: Date) =>
    expiryDate ? Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000) : 0;

  const mapDaysPending = (createdAt: Date) =>
    Math.ceil((now.getTime() - createdAt.getTime()) / 86400000);

  res.json({
    counts: {
      expiringSoon: expiringSoon.length,
      expired: expired.length,
      pendingReview: pendingReview.length,
      recentlyRejected: recentlyRejected.length,
    },
    expiringSoon: expiringSoon.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      company: doc.company,
      category: doc.category,
      expiryDate: doc.expiryDate,
      daysLeft: mapDaysLeft(doc.expiryDate),
    })),
    expired: expired.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      company: doc.company,
      category: doc.category,
      expiryDate: doc.expiryDate,
      daysOverdue: doc.expiryDate ? Math.abs(mapDaysLeft(doc.expiryDate)) : 0,
    })),
    pendingReview: pendingReview.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      company: doc.company,
      category: doc.category,
      status: doc.status,
      daysPending: mapDaysPending(doc.createdAt),
    })),
    recentlyRejected: recentlyRejected.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      company: doc.company,
      category: doc.category,
      reviewNotes: doc.reviewNotes,
      rejectedAt: doc.updatedAt,
    })),
  });
};

export const reviewDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  const { status, reviewNotes } = req.body;
  const doc = await DocumentModel.findById(req.params.id);
  if (!doc) { res.status(404).json({ message: 'Document not found' }); return; }

  doc.status = status;
  doc.reviewNotes = reviewNotes;
  doc.reviewedBy = req.user?.id as unknown as typeof doc.reviewedBy;
  await doc.save();

  const populated = await doc.populate([
    { path: 'uploadedBy', select: 'name email' },
    { path: 'reviewedBy', select: 'name' },
  ]);
  res.json(populated);
};

export const deleteDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  const doc = await DocumentModel.findById(req.params.id);
  if (!doc) { res.status(404).json({ message: 'Not found' }); return; }
  await doc.deleteOne();
  res.json({ message: 'Deleted' });
};
