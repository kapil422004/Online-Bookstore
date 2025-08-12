import Book from "../model/book.model.js";

export const addBook = async (req, res) => {
    try {

        //fetch book details
        const { title, description, price, category, imageUrl } = req.body;

        //find the existing book
        const existingBook = await Book.findOne({ title: title });

        if (existingBook) {
            return res.status(400).json(
                {
                    success: false,
                    message: 'This book already exists in database.'
                }
            )
        }

        if (!title || !description || !price || !category || !imageUrl) {
            return res.status(400).json(
                {
                    success: false,
                    message: 'All fields are required.'
                }
            )
        }

        const book = await Book.create(
            {
                title,
                description,
                price,
                category,
                imageUrl
            }
        );

        return res.status(201).json(
            {
                success: true,
                data: book,
                message: 'Book created successfully'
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

export const getBooks = async (req, res) => {
    try {

        const books = await Book.find({});


        return res.status(200).json(
            {
                success: true,
                data: books,
                message: 'Books data fetched.'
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