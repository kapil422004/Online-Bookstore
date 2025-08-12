import User from "../model/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const signup = async (req, res) => {
  try {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json(
        {
          success: false,
          message: 'All fields are required.'
        }
      )
    }

    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: name,
      email: email,
      password: hashedPassword
    });

    //generate token
    const token = jwt.sign({ _id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
    };

    res.cookie("token", token, options);

    return res.status(201).json(
      {
        success: true,
        data: newUser,
        message: 'User is successfully registered.'
      }
    )
  } catch (error) {
    console.log("error: " + error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req, res) => {
  try {

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(
        {
          success: false,
          message: 'All fields are required.'
        }
      )
    }
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "No user Exist Signup First" });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    //generate token
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
    };

    res.cookie("token", token, options);

    return res.status(200).json(
      {
        success:true,
        data:user,
        message:'User is logged in.'
      }
    )

  } catch (error) {
    console.error(error);
  }
}

export const logout = async (req, res) => {
  try {

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
    }

    res.clearCookie("token",options);

    return res.status(200).json(
      {
        success:true,
        message:'User is successfully logged out'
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

export const getProfile = async (req, res) => {
  try {

    const userId = req.user._id ;
    const user = await User.findById(userId).select("-password");
    if(!user) {
      return res.status(400).json(
        {
          success:false,
          message:'No User found'
        }
      )
    }

    return res.status(200).json(
      {
        success: true,
        data: user,
        message:'User profile data fetched'
      }
    )

  } catch (err) {
    console.log(err.message)
    res.status(500).json(
      {
        success: false,
        message: err.message
      }
    )
  }
}