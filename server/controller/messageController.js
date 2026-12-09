
import cloudinary from "../lib/cloudinary.js";
import Message from "../models/message.js";
import User from "../models/User.js";
import { io } from "../server.js";

// Get all users except the logged-in user
export const getUsersForSideBar = async (req, res) => {
    try {
        const userId = req.user._id;

        const filteredUsers = await User.find({
            _id: { $ne: userId }
        }).select("-password");

        // Get unread message counts in one database query
        const unreadCounts = await Message.aggregate([
            {
                $match: {
                    receiverId: userId,
                    seen: false
                }
            },
            {
                $group: {
                    _id: "$senderId",
                    count: { $sum: 1 }
                }
            }
        ]);

        const unseenMessages = {};

        unreadCounts.forEach((item) => {
            unseenMessages[String(item._id)] = item.count;
        });

        res.status(200).json({
            success: true,
            users: filteredUsers,
            unseenMessages
        });

    } catch (error) {
        console.error("Get Users Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all messages for selected user
export const getMessages = async (req, res) => {
    try {
        const { id: selectedUserId } = req.params;
        const myId = req.user._id;

        // Mark received messages as seen
        await Message.updateMany(
            {
                senderId: selectedUserId,
                receiverId: myId,
                seen: false
            },
            {
                $set: { seen: true }
            }
        );

        // Fetch conversation messages
        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: selectedUserId },
                { senderId: selectedUserId, receiverId: myId }
            ]
        }).sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            messages
        });

    } catch (error) {
        console.error("Get Messages Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Mark message as seen using message ID
export const markMessageAsSeen = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Only the receiver can mark a message as seen
        const updatedMessage = await Message.findOneAndUpdate(
            {
                _id: id,
                receiverId: userId,
                seen: false
            },
            {
                $set: { seen: true }
            },
            {
                new: true
            }
        );

        if (!updatedMessage) {
            return res.status(404).json({
                success: false,
                message: "Message not found or already seen"
            });
        }

        res.status(200).json({
            success: true,
            message: "Message marked as seen"
        });

    } catch (error) {
        console.error("Mark Seen Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Send message to selected user
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;

        // Validate message content
        if ((!text || !text.trim()) && !image) {
            return res.status(400).json({
                success: false,
                message: "Message text or image is required"
            });
        }

        // Verify receiver exists
        const receiver = await User.findById(receiverId).select("_id");

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found"
            });
        }

        let imageUrl;

        // Upload image to Cloudinary
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image, {
                resource_type: "image"
            });

            imageUrl = uploadResponse.secure_url;
        }

        // Save message in MongoDB
        const newMessage = await Message.create({
            senderId,
            receiverId,
            text: text?.trim() || undefined,
            image: imageUrl
        });

        // Deliver message to all receiver connections
        io.to(`user:${String(receiverId)}`).emit(
            "newMessage",
            newMessage
        );

        res.status(201).json({
            success: true,
            newMessage
        });

    } catch (error) {
        console.error("Send Message Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
