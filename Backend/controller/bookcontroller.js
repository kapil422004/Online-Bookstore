import Book from "../model/book.model.js";
import mongoose from "mongoose";

export const addBook = async (req, res) => {
    try {
        const { title, author, description, price, category, stock, image } = req.body;

        // Validate required fields
        if (!title || !price) {
            return res.status(400).json({
                success: false,
                message: 'Title and price are required fields.'
            });
        }

        // Validate price is a positive number
        if (price <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a positive number.'
            });
        }

        // Check if book with same title and author already exists
        const existingBook = await Book.findOne({
            title: title.trim(),
            author: author?.trim() || "Unknown"
        });

        if (existingBook) {
            return res.status(400).json({
                success: false,
                message: 'A book with this title and author already exists in the database.'
            });
        }

        // Create book object
        const bookData = {
            title: title.trim(),
            price: parseFloat(price)
        };

        // Add optional fields if provided
        if (author) bookData.author = author.trim();
        if (description) bookData.description = description.trim();
        if (category) bookData.category = category.trim();
        if (stock !== undefined) bookData.stock = parseInt(stock);
        if (image) bookData.image = image.trim();

        const book = await Book.create(bookData);

        return res.status(201).json({
            success: true,
            data: book,
            message: 'Book created successfully'
        });

    } catch (err) {
        console.error('Add book error:', err);
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

export const getBooks = async (req, res) => {
    try {

        const books = await Book.find({});


        return res.status(200).json(
            {
                success: true,
                data: books
            }
        )

    } catch (err) {
        res.status(500).json(
            {
                success: false,
                message: err.message
            }
        )
    }
}