import express from 'express';
import {
    createOrder,
    getUserOrders,
    getOrderById,
    cancelOrder,
    getOrderSummary,
    trackOrder
} from '../controller/ordercontroller.js';
import { isAuthenticated } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(isAuthenticated);

router.post('/create', createOrder);
router.get('/', getUserOrders);
router.get('/summary', getOrderSummary);
router.get('/:orderId', getOrderById);
router.put('/cancel/:orderId', cancelOrder);
router.get('/track/:orderNumber', trackOrder);

export default router;