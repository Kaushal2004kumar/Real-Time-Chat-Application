
import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["1.1.1.1", "1.0.0.1"]);

export const connectDB = async () => {
    try {
        const connection = await mongoose.connect(
            process.env.MONGODB_URI,
            {
                dbName: "REAL-TIME-CHAT-APPLICATION",
                serverSelectionTimeoutMS: 15000,
                connectTimeoutMS: 10000,
            }
        );

        console.log("Database Connected!");
        console.log("MongoDB Host:", connection.connection.host);
        console.log("Database Name:", connection.connection.name);

    } catch (error) {
        console.error("MongoDB Error:", error);
        throw error;
    }
};
