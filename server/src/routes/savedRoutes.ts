import { Router } from 'express';
import {
  getSavedItems,
  mergeSavedProducts,
  removeSavedProduct,
  saveProduct,
} from '../controllers/savedController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getSavedItems);
router.post('/merge', mergeSavedProducts);
router.post('/:productId', saveProduct);
router.delete('/:productId', removeSavedProduct);

export default router;
