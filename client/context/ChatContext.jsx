
import {
    createContext,
    useState,
    useContext,
    useEffect,
    useRef
} from "react";

import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unseenMessages, setUnseenMessages] = useState({});

    const { socket, axios } = useContext(AuthContext);

    // Track the latest conversation request
    const messageRequestRef = useRef(0);

    // Get all users for sidebar
    const getUsers = async () => {
        try {
            const { data } = await axios.get("/api/messages/users");

            if (data.success) {
                setUsers(data.users);
                setUnseenMessages(data.unseenMessages || {});
            }

        } catch (error) {
            console.error("Get Users Error:", error);

            toast.error(
                error.response?.data?.message || error.message
            );
        }
    };

    // Get messages for selected user
    const getMessages = async (userId) => {
        const requestId = ++messageRequestRef.current;

        try {
            const { data } = await axios.get(
                `/api/messages/${userId}`
            );

            // Ignore outdated conversation responses
            if (requestId !== messageRequestRef.current) return;

            if (data.success) {
                setMessages(data.messages || []);

                // Clear unread count for this conversation
                setUnseenMessages((prev) => ({
                    ...prev,
                    [userId]: 0
                }));
            }

        } catch (error) {
            if (requestId !== messageRequestRef.current) return;

            console.error("Get Messages Error:", error);

            toast.error(
                error.response?.data?.message || error.message
            );
        }
    };

    // Send message to selected user
    const sendMessage = async (messageData) => {
        if (!selectedUser) return false;

        try {
            const { data } = await axios.post(
                `/api/messages/send/${selectedUser._id}`,
                messageData
            );

            if (data.success) {

                // Prevent duplicate messages
                setMessages((prevMessages) => {
                    const alreadyExists = prevMessages.some(
                        (msg) =>
                            String(msg._id) === String(data.newMessage._id)
                    );

                    if (alreadyExists) return prevMessages;

                    return [...prevMessages, data.newMessage];
                });

                return true;

            } else {
                toast.error(data.message || "Message sending failed");
                return false;
            }

        } catch (error) {
            console.error("Send Message Error:", error);

            toast.error(
                error.response?.data?.message || error.message
            );

            return false;
        }
    };

    // Subscribe to incoming messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (newMessage) => {

            console.log("Incoming Socket Message:", newMessage);

            const isCurrentChat =
                selectedUser &&
                String(newMessage.senderId) === String(selectedUser._id);

            if (isCurrentChat) {

                // Add incoming message without duplicates
                setMessages((prevMessages) => {
                    const alreadyExists = prevMessages.some(
                        (msg) =>
                            String(msg._id) === String(newMessage._id)
                    );

                    if (alreadyExists) return prevMessages;

                    return [...prevMessages, newMessage];
                });

                // Mark incoming message as seen
                axios.put(`/api/messages/mark/${newMessage._id}`)
                    .then(() => {
                        setMessages((prevMessages) =>
                            prevMessages.map((msg) =>
                                String(msg._id) === String(newMessage._id)
                                    ? { ...msg, seen: true }
                                    : msg
                            )
                        );
                    })
                    .catch((error) => {
                        console.error(
                            "Mark Seen Error:",
                            error.response?.data || error.message
                        );
                    });

                // Clear unread count for current conversation
                setUnseenMessages((prev) => ({
                    ...prev,
                    [newMessage.senderId]: 0
                }));

            } else {

                // Increase unread count
                setUnseenMessages((prev) => ({
                    ...prev,
                    [newMessage.senderId]:
                        (prev[newMessage.senderId] || 0) + 1
                }));
            }
        };

        socket.on("newMessage", handleNewMessage);

        return () => {
            socket.off("newMessage", handleNewMessage);
        };

    }, [socket, selectedUser, axios]);

    // Invalidate old requests when selected conversation changes
    useEffect(() => {
        messageRequestRef.current++;
        setMessages([]);

        if (selectedUser?._id) {
            getMessages(selectedUser._id);
        }
    }, [selectedUser]);

    const value = {
        messages,
        users,
        selectedUser,
        getUsers,
        getMessages,
        setMessages,
        sendMessage,
        setSelectedUser,
        unseenMessages,
        setUnseenMessages
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
};
