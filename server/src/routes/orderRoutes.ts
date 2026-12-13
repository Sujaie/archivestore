import { Router } from 'express';
import {
  getMyOrders,
  getOrderByNumber,
  initiateCheckout,
  markOrderFailed,
  verifyOrderPayment,
} from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

// Specific paths MUST be registered before parameterized :orderNumber / :id routes
router.post('/checkout', initiateCheckout);
router.post('/verify', verifyOrderPayment);
router.get('/my', getMyOrders);
router.post('/:id/fail', markOrderFailed);
router.get('/:orderNumber', getOrderByNumber);

export default router;
