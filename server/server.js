
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';

import { connectDB } from './lib/db.js';
import userRouter from './routes/userRoutes.js';
import messageRouter from './routes/messageRoutes.js';



const app = express();
const server = http.createServer(app);

// Middleware setup
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));

// Initialise Socket.IO server
export const io = new Server(server, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});


// Store all active socket connections for each user
export const userSocketMap = new Map();

// Socket.IO connection handlers
io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    if (!userId) {
        socket.disconnect();
        return;
    }

    const normalizedUserId = String(userId);

    console.log("User Connected:", normalizedUserId);

    // Join a private room for this user
    socket.join(`user:${normalizedUserId}`);

    // Track multiple connections for the same user
    const userSockets = userSocketMap.get(normalizedUserId) || new Set();

    userSockets.add(socket.id);
    userSocketMap.set(normalizedUserId, userSockets);

    // Send updated online users
    io.emit("getOnlineUsers", [...userSocketMap.keys()]);

    socket.on("disconnect", () => {
        console.log("User Disconnected:", normalizedUserId);

        const activeSockets = userSocketMap.get(normalizedUserId);

        if (activeSockets) {
            activeSockets.delete(socket.id);

            // Mark offline only when all connections are closed
            if (activeSockets.size === 0) {
                userSocketMap.delete(normalizedUserId);
            }
        }

        io.emit("getOnlineUsers", [...userSocketMap.keys()]);
    });
});


// Health check routes
app.get('/', (req, res) => {
    res.send('ChatFlow server is running');
});

app.get('/api/health', (req, res) => {
    res.send('Server is live!');
});

// API routes
app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// Start server only after MongoDB connects
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
