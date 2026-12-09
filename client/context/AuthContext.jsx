
import { createContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);

    const socketRef = useRef(null);
    const connectingUserRef = useRef(null);

    // Connect Socket.IO
    const connectSocket = (userData) => {
        if (!userData?._id) return;

        const userId = String(userData._id);

        // Prevent duplicate connections for the same user
        if (socketRef.current) {
            const existingUserId = String(
                socketRef.current.io.opts.query?.userId || ""
            );

            if (existingUserId === userId) {
                if (!socketRef.current.connected) {
                    socketRef.current.connect();
                }
                return;
            }

            // Disconnect previous user's socket
            socketRef.current.disconnect();
            socketRef.current = null;
            setSocket(null);
        }

        // Prevent duplicate socket creation
        if (connectingUserRef.current === userId) return;

        connectingUserRef.current = userId;

        const newSocket = io(backendUrl, {
            query: { userId },
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000
        });

        socketRef.current = newSocket;
        setSocket(newSocket);

        newSocket.on("connect", () => {
            console.log("Socket Connected:", newSocket.id);
        });

        newSocket.on("disconnect", (reason) => {
            console.log("Socket Disconnected:", reason);

            setOnlineUsers([]);
        });

        newSocket.on("connect_error", (error) => {
            console.error("Socket Connection Error:", error.message);
        });

        newSocket.on("getOnlineUsers", (userIds) => {
            setOnlineUsers(userIds);
        });

        newSocket.on("connect", () => {
            connectingUserRef.current = null;
        });
    };

    // Disconnect Socket.IO
    const disconnectSocket = () => {
        if (socketRef.current) {
            socketRef.current.removeAllListeners();
            socketRef.current.disconnect();
            socketRef.current = null;
        }

        connectingUserRef.current = null;

        setSocket(null);
        setOnlineUsers([]);
    };

    // Check authentication
    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/api/auth/check");

            if (data.success) {
                setAuthUser(data.user);
                connectSocket(data.user);
            } else {
                setAuthUser(null);
            }

        } catch (error) {
            console.error("Authentication Check Failed:", error);

            setAuthUser(null);
            disconnectSocket();
        }
    };

    // Login and Signup
    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(
                `/api/auth/${state}`,
                credentials
            );

            if (data.success) {
                axios.defaults.headers.common["token"] = data.token;

                setToken(data.token);
                localStorage.setItem("token", data.token);

                setAuthUser(data.userData);

                disconnectSocket();
                connectSocket(data.userData);

                toast.success(data.message || "Login successful");

                return true;
            }

            toast.error(data.message || "Authentication failed");
            return false;

        } catch (error) {
            console.error("Authentication Error:", error);

            toast.error(
                error.response?.data?.message || error.message
            );

            return false;
        }
    };

    // Logout
    const logout = async () => {
        localStorage.removeItem("token");

        delete axios.defaults.headers.common["token"];

        setToken(null);
        setAuthUser(null);

        disconnectSocket();

        toast.success("Logged out successfully");
    };

    // Update Profile
    const updateProfile = async (body) => {
        try {
            const { data } = await axios.put(
                "/api/auth/update-profile",
                body
            );

            if (data.success) {
                setAuthUser(data.user);

                toast.success("Profile updated successfully");

                return true;
            }

            toast.error(data.message);
            return false;

        } catch (error) {
            toast.error(
                error.response?.data?.message || error.message
            );

            return false;
        }
    };

    // Initial Authentication Check
    useEffect(() => {
        const savedToken = localStorage.getItem("token");

        if (savedToken) {
            axios.defaults.headers.common["token"] = savedToken;
            checkAuth();
        }

        return () => {
            // Cleanup on component unmount
            socketRef.current?.disconnect();
            socketRef.current = null;
            connectingUserRef.current = null;
        };
    }, []);

    const value = {
        axios,
        authUser,
        onlineUsers,
        socket,
        token,
        login,
        logout,
        updateProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
