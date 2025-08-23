// ===== ORDER MODEL =====
import mongoose, { Schema } from "mongoose";

const orderItemSchema = new Schema({
    book: {
        type: Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    // Store book details at time of order (in case book details change later)
    bookSnapshot: {
        title: String,
        author: String,
        image: String
    }
});

const shippingAddressSchema = new Schema({
    fullName: {
        type: String,
        required: true
    },
    addressLine1: {
        type: String,
        required: true
    },
    addressLine2: String,
    city: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    pincode: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    }
});

const orderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderItems: [orderItemSchema],
    shippingAddress: {
        type: shippingAddressSchema,
        required: true
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['COD', 'ONLINE', 'CARD']
    },
    paymentStatus: {
        type: String,
        default: 'PENDING',
        enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED']
    },
    orderStatus: {
        type: String,
        default: 'PLACED',
        enum: ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURNED']
    },
    orderTotal: {
        itemsPrice: {
            type: Number,
            required: true,
            min: 0
        },
        shippingPrice: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        taxPrice: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        totalPrice: {
            type: Number,
            required: true,
            min: 0
        }
    },
    orderNumber: {
        type: String,
        unique: true,
        required: true
    },
    estimatedDelivery: Date,
    deliveredAt: Date,
    notes: String
}, { 
    timestamps: true 
});

// Generate order number before saving
orderSchema.pre('save', function(next) {
    if (!this.orderNumber) {
        this.orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    }
    next();
});

const Order = mongoose.model("Order", orderSchema);
export default Order;