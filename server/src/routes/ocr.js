/**
 * OCR ROUTES
 * Enterprise OCR and document processing endpoints
 */

import express from 'express';
import { createLogger } from '../utils/logger.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';

const router = express.Router();
const logger = createLogger('ocr');

router.post('/upload', requireFeatureFlag('OCR_INSURANCE_CARD_SCAN'), (req, res) => {
  logger.info('OCR upload requested', { requestId: req.requestId });
  res.json({
    success: true,
    message: 'OCR upload endpoint ready for implementation',
    requestId: req.requestId
  });
});

export default router;