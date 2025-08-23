import express from "express";
import { addBook, getBooks } from "../controller/bookcontroller.js";

const router = express.Router();

router.post("/add",addBook);
router.get("/",getBooks);

export default router;