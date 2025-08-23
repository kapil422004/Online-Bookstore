import express from "express";
import { addToCart, getCartItems, updateCartItem, removeFromCart, clearCart } from "../controller/cart.controller.js";

const router = express.Router();

import { isAuthenticated } from "../middleware/auth.middleware.js"

router.post('/add', isAuthenticated, addToCart);
router.get('/', isAuthenticated, getCartItems);
router.put('/update', isAuthenticated, updateCartItem);
router.delete('/remove/:bookId', isAuthenticated, removeFromCart);
router.delete('/clear', isAuthenticated, clearCart);


export default router;