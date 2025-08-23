import mongoose from "mongoose";

const bookSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    author: {
        type: String,
        default: "Unknown"
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        required: true
    },
    category: {
        type: String
    },
    stock: {
        type: Number,
        default: 0,
        min: 0
    },
    image: {
        type: String // renamed from imageUrl for consistency
    }
}, { timestamps: true });

const Book = mongoose.model("Book", bookSchema);
export default Book;
