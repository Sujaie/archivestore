import { Router } from 'express';
import {
  getChannelStats,
  getProductBySlug,
  getProducts,
} from '../controllers/productController.js';

const router = Router();

// Register /channels BEFORE /:slug so "channels" is never parsed as a product slug
router.get('/', getProducts);
router.get('/channels', getChannelStats);
router.get('/:slug', getProductBySlug);

export default router;
