import mongoose from "mongoose";

const bookSchema = mongoose.Schema({
    
        title: {
            type:String,
            required:true
        },
        description: {
            type:String,
        },
        price: {
            type:String,
            required:true
        },
        category: {
            type:String
        },
        imageUrl: {
            type:String
        }
    
},{timestamps:true});

const Book = mongoose.model("Book",bookSchema);

export default Book;