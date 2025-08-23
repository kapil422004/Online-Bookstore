// ===== CART CONTROLLER (Improved) =====
import User from "../model/user.model.js";
import Book from "../model/book.model.js";
import mongoose from "mongoose";

export const addToCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { bookId, quantity = 1 } = req.body;

        // Validate quantity
        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1."
            });
        }

        // Check if book exists
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found."
            });
        }

        // Find user and check if book already in cart
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Check if book already exists in cart
        const existingCartItem = user.cartItems.find(
            item => item.book.toString() === bookId
        );

        if (existingCartItem) {
            // Update quantity if book already in cart
            existingCartItem.quantity += quantity;
        } else {
            // Add new item to cart
            user.cartItems.push({
                book: bookId,
                quantity: quantity
            });
        }

        await user.save();

        // Populate cart items for response
        const updatedUser = await User.findById(userId).populate({
            path: 'cartItems.book',
            select: 'title author price image stock'
        });

        return res.status(200).json({
            success: true,
            message: "Item added to cart successfully",
            cartItems: updatedUser.cartItems,
            totalItems: updatedUser.cartItems.reduce((total, item) => total + item.quantity, 0)
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const getCartItems = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId).populate({
            path: 'cartItems.book',
            select: 'title author price image stock'
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Calculate total price
        const totalPrice = user.cartItems.reduce((total, item) => {
            return total + (item.book.price * item.quantity);
        }, 0);

        const totalItems = user.cartItems.reduce((total, item) => total + item.quantity, 0);

        return res.status(200).json({
            success: true,
            cartItems: user.cartItems,
            summary: {
                totalItems,
                totalPrice: totalPrice.toFixed(2)
            }
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const userId = req.user._id;
        const { bookId, quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1."
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const cartItem = user.cartItems.find(
            item => item.book.toString() === bookId
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Item not found in cart."
            });
        }

        cartItem.quantity = quantity;
        await user.save();

        // Return updated cart
        const updatedUser = await User.findById(userId).populate({
            path: 'cartItems.book',
            select: 'title author price image stock'
        });

        return res.status(200).json({
            success: true,
            message: "Cart updated successfully",
            cartItems: updatedUser.cartItems
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { bookId } = req.params;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const initialLength = user.cartItems.length;
        user.cartItems = user.cartItems.filter(
            item => item.book.toString() !== bookId
        );

        if (user.cartItems.length === initialLength) {
            return res.status(404).json({
                success: false,
                message: "Item not found in cart."
            });
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Item removed from cart successfully",
            cartItems: user.cartItems
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const clearCart = async (req, res) => {
    try {
        const userId = req.user._id;

        await User.findByIdAndUpdate(userId, { cartItems: [] });

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

