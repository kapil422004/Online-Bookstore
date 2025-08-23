// ===== ORDER CONTROLLERS =====
import Order from "../model/order.model.js";
import User from "../model/user.model.js";
import Book from "../model/book.model.js";
import mongoose from "mongoose";

// Create Order from Cart
export const createOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { shippingAddress, paymentMethod, notes } = req.body;

        // Validate required fields
        if (!shippingAddress || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Shipping address and payment method are required."
            });
        }

        // Get user with cart items
        const user = await User.findById(userId).populate({
            path: 'cartItems.book',
            select: 'title author price stock image'
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.cartItems || user.cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty. Add items to cart before placing order."
            });
        }

        // Validate stock availability
        const stockValidation = [];
        for (let cartItem of user.cartItems) {
            if (cartItem.book.stock < cartItem.quantity) {
                stockValidation.push({
                    bookTitle: cartItem.book.title,
                    requestedQuantity: cartItem.quantity,
                    availableStock: cartItem.book.stock
                });
            }
        }

        if (stockValidation.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Some items are out of stock",
                stockIssues: stockValidation
            });
        }

        // Prepare order items with price snapshot
        const orderItems = user.cartItems.map(cartItem => ({
            book: cartItem.book._id,
            quantity: cartItem.quantity,
            price: cartItem.book.price,
            bookSnapshot: {
                title: cartItem.book.title,
                author: cartItem.book.author,
                image: cartItem.book.image
            }
        }));

        // Calculate totals
        const itemsPrice = orderItems.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);

        const shippingPrice = itemsPrice > 500 ? 0 : 50; // Free shipping above ₹500
        const taxPrice = itemsPrice * 0.18; // 18% GST
        const totalPrice = itemsPrice + shippingPrice + taxPrice;

        // Set estimated delivery (7 days from now)
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);

        // Create order
        const order = new Order({
            user: userId,
            orderItems,
            shippingAddress,
            paymentMethod,
            orderTotal: {
                itemsPrice: Math.round(itemsPrice * 100) / 100,
                shippingPrice,
                taxPrice: Math.round(taxPrice * 100) / 100,
                totalPrice: Math.round(totalPrice * 100) / 100
            },
            estimatedDelivery,
            notes,
            paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PENDING'
        });

        const savedOrder = await order.save();

        // Update book stock (reduce quantities)
        const stockUpdates = user.cartItems.map(cartItem => ({
            updateOne: {
                filter: { _id: cartItem.book._id },
                update: { $inc: { stock: -cartItem.quantity } }
            }
        }));
        await Book.bulkWrite(stockUpdates);

        // Clear user's cart
        user.cartItems = [];
        await user.save();

        // Populate order for response
        const populatedOrder = await Order.findById(savedOrder._id).populate({
            path: 'orderItems.book',
            select: 'title author image'
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: populatedOrder
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Get User's Orders
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.user._id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const orders = await Order.find({ user: userId })
            .populate({
                path: 'orderItems.book',
                select: 'title author image'
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalOrders = await Order.countDocuments({ user: userId });

        return res.status(200).json({
            success: true,
            orders,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalOrders / limit),
                totalOrders,
                hasMore: page < Math.ceil(totalOrders / limit)
            }
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Get Single Order Details
export const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user._id;

        const order = await Order.findOne({ 
            _id: orderId, 
            user: userId 
        }).populate({
            path: 'orderItems.book',
            select: 'title author image description'
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Cancel Order (Only if order status is PLACED or CONFIRMED)
export const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user._id;
        const { cancelReason } = req.body;

        const order = await Order.findOne({ 
            _id: orderId, 
            user: userId 
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        // Check if order can be cancelled
        if (!['PLACED', 'CONFIRMED'].includes(order.orderStatus)) {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel order. Current status: ${order.orderStatus}`
            });
        }

        // Update order status
        order.orderStatus = 'CANCELLED';
        order.notes = cancelReason || 'Cancelled by user';
        await order.save();

        // Restore book stock
        const stockUpdates = order.orderItems.map(item => ({
            updateOne: {
                filter: { _id: item.book },
                update: { $inc: { stock: item.quantity } }
            }
        }));
        await Book.bulkWrite(stockUpdates);

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            order
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Get Order Summary/Statistics
export const getOrderSummary = async (req, res) => {
    try {
        const userId = req.user._id;

        const summary = await Order.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId) } },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    totalSpent: { $sum: "$orderTotal.totalPrice" },
                    deliveredOrders: {
                        $sum: { $cond: [{ $eq: ["$orderStatus", "DELIVERED"] }, 1, 0] }
                    },
                    pendingOrders: {
                        $sum: { 
                            $cond: [
                                { $in: ["$orderStatus", ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"]] }, 
                                1, 
                                0
                            ] 
                        }
                    },
                    cancelledOrders: {
                        $sum: { $cond: [{ $eq: ["$orderStatus", "CANCELLED"] }, 1, 0] }
                    }
                }
            }
        ]);

        // Recent orders
        const recentOrders = await Order.find({ user: userId })
            .populate({
                path: 'orderItems.book',
                select: 'title author image'
            })
            .sort({ createdAt: -1 })
            .limit(5);

        const result = summary[0] || {
            totalOrders: 0,
            totalSpent: 0,
            deliveredOrders: 0,
            pendingOrders: 0,
            cancelledOrders: 0
        };

        return res.status(200).json({
            success: true,
            summary: {
                ...result,
                totalSpent: Math.round(result.totalSpent * 100) / 100
            },
            recentOrders
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// Track Order Status
export const trackOrder = async (req, res) => {
    try {
        const { orderNumber } = req.params;
        const userId = req.user._id;

        const order = await Order.findOne({ 
            orderNumber, 
            user: userId 
        }).select('orderNumber orderStatus estimatedDelivery deliveredAt createdAt orderItems');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        // Create tracking timeline
        const statusTimeline = [
            { status: 'PLACED', label: 'Order Placed', completed: true, date: order.createdAt },
            { status: 'CONFIRMED', label: 'Order Confirmed', completed: ['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.orderStatus) },
            { status: 'PACKED', label: 'Order Packed', completed: ['PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.orderStatus) },
            { status: 'SHIPPED', label: 'Order Shipped', completed: ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.orderStatus) },
            { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', completed: ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.orderStatus) },
            { status: 'DELIVERED', label: 'Delivered', completed: order.orderStatus === 'DELIVERED', date: order.deliveredAt }
        ];

        return res.status(200).json({
            success: true,
            tracking: {
                orderNumber: order.orderNumber,
                currentStatus: order.orderStatus,
                estimatedDelivery: order.estimatedDelivery,
                timeline: statusTimeline,
                totalItems: order.orderItems.reduce((total, item) => total + item.quantity, 0)
            }
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};
