import User from "../model/user.model.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const isAuthenticated = async (req,res,next) => {
    try {
        const {token} = req.cookies ;
        console.log(token);
        if(!token) {
            return res.status(400).json(
                {
                    success:false,
                    message:'Access Denied.'
                }
            );
        }
        const decodedToken = jwt.verify(token,process.env.JWT_SECRET);
        const user = await User.findById(decodedToken._id);
        console.log(user);
        if(!user) {
            return res.status(400).json(
                {
                    success:false,
                    message:'Access denied'
                }
            )
        }
        req.user = user ;
        next();

    } catch (err) {
        res.status(500).json(
            {
                success:false,
                message: err.message
            }
        )
    }
}