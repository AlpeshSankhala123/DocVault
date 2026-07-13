import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { login, getMe } from '../controllers/authController';
import {
  getDocuments, getStats, getReports, getAlerts,
  uploadDocument, reviewDocument, deleteDocument,
} from '../controllers/documentController';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, getMe);
router.get('/documents', authenticate, getDocuments);
router.get('/documents/stats', authenticate, getStats);
router.get('/documents/reports', authenticate, getReports);
router.get('/documents/alerts', authenticate, getAlerts);
router.post('/documents', authenticate, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      res.status(400).json({ message: err.message || 'File upload failed' });
      return;
    }
    next();
  });
}, uploadDocument);
router.put('/documents/:id/review', authenticate, authorize('admin', 'compliance_officer'), reviewDocument);
router.delete('/documents/:id', authenticate, authorize('admin'), deleteDocument);

export default router;
