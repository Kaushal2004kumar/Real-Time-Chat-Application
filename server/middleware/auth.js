
import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Middleware to protect routes
export const protectRoute = async (req, res, next) => {
    try {

        // Get JWT token from request headers
        const token = req.headers.token;

        // Check whether token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // Check JWT secret configuration
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing from environment variables");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check decoded user ID
        if (!decoded?.userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        // Find authenticated user
        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again."
            });
        }

        // Attach authenticated user to request
        req.user = user;

        next();

    } catch (error) {

        console.error("Authentication Middleware Error:", error.message);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "CastError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token. Please login again."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
