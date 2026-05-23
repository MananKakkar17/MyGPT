import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import chatRoutes from "./routes/chat.js";
import authRoutes from "./routes/auth.js";
import dashboardRoutes from "./routes/dashboard.js";

dotenv.config({ path: new URL(".env", import.meta.url), quiet: true });

const app = express();
const PORT = process.env.PORT || 8080;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "../frontend/dist");

// middleware
app.use(express.json());
app.use(cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true,
    credentials: true
}));

// routes
app.use("/api", authRoutes);
app.use("/api", chatRoutes);
app.use("/api", dashboardRoutes);

if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api).*/, (req, res) => {
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}

// DB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected with DB");
    } catch (err) {
        console.log("DB connection failed", err);
    }
};

// server start
app.listen(PORT, async () => {
    console.log(`Server running on ${PORT}`);
    await connectDB();
});

// app.post("/test", async (req, res) => {
 
// });
