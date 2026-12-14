
import mongoose from "mongoose";
import dns from "node:dns";

// Use Cloudflare DNS only during local development
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["1.1.1.1", "1.0.0.1"]);
}

export const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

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

        return connection;

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};
