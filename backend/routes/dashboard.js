import express from "express";
import Thread from "../models/thread.js";
import requireAuth from "../middleware/auth.js";

const router = express.Router();

router.get("/dashboard", requireAuth, async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user.id }).sort({ updatedAt: -1 });
        const totalMessages = threads.reduce((sum, thread) => sum + thread.messages.length, 0);
        const assistantMessages = threads.reduce((sum, thread) => {
            return sum + thread.messages.filter((message) => message.role === "assistant").length;
        }, 0);

        res.status(200).json({
            totalThreads: threads.length,
            totalMessages,
            assistantMessages,
            recentThreads: threads.slice(0, 5).map((thread) => ({
                threadId: thread.threadId || thread.threadID,
                title: thread.title,
                updatedAt: thread.updatedAt,
                messages: thread.messages.length
            }))
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message || "Failed to load dashboard" });
    }
});

export default router;
