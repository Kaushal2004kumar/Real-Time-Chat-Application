
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";
import { after } from "node:test";

// Remove password before sending user data to frontend
const formatUser = (user) => {
    const userObject = user.toObject();
    delete userObject.password;
    return userObject;
};

// Sign up a new user
export const signup = async (req, res) => {
    try {
        const { fullName, email, password, bio } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Missing Details"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Account already exists"
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName,
            email: normalizedEmail,
            password: hashedPassword,
            bio
        });

        const token = generateToken(newUser._id);

        return res.status(201).json({
            success: true,
            userData: formatUser(newUser),
            token,
            message: "Account created successfully"
        });

    } catch (error) {
        console.error("Signup Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Login a user
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const userData = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!userData) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            userData.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            });
        }

        const token = generateToken(userData._id);

        return res.status(200).json({
            success: true,
            userData: formatUser(userData),
            token,
            message: "Login successfully"
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Check authentication
export const checkAuth = (req, res) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }

    const user = req.user.toObject
        ? formatUser(req.user)
        : { ...req.user };

    delete user.password;

    return res.status(200).json({
        success: true,
        user
    });
};

// Update user profile
export const updateProfile = async (req, res) => {
    try {
        const { profilePic, bio, fullName } = req.body;
        const userId = req.user._id;

        const updateData = {};

        if (bio !== undefined) updateData.bio = bio;
        if (fullName !== undefined) updateData.fullName = fullName;

        if (profilePic) {
            const upload = await cloudinary.uploader.upload(profilePic);
            updateData.profilePic = upload.secure_url;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            {
                returnDocument: 'after',
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        // console.error("Update Profile Error:", error.message);

        // return res.status(500).json({
        //     success: false,
        //     message: error.message
        // });


        console.error("========== UPDATE PROFILE ERROR ==========");
        console.error("Error value:", error);
        console.error("Error type:", typeof error);
        console.error("Error JSON:", JSON.stringify(error, Object.getOwnPropertyNames(error || {})));
        console.error("===========================================");

        return res.status(500).json({
            success: false,
            message: error?.message || String(error) || "Unknown server error"
        });

    }
};
