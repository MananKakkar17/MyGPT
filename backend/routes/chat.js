

import express from "express";
import Thread from "../models/thread.js";
import requireAuth from "../middleware/auth.js";
import getGroqAPIResponse from "../utils/groq.js";

const router = express.Router();


// TEST ROUTE
router.post("/test", async (req, res) => {
    try {
        const thread = new Thread({
            threadID: "xyz",
            threadId: "xyz",
            title: "Testing new thread",
            messages: []
        });

        const response = await thread.save();

        res.status(200).json(response);

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "failed to save in db" });
    }
});


// GET ALL THREADS
router.get("/thread", requireAuth, async (req, res) => {
    try {

        const threads = await Thread.find({ userId: req.user.id })
            .sort({ updatedAt: -1 });

        // descending order -> latest thread on top
        res.status(200).json(threads.map((thread) => ({
            threadId: thread.threadId || thread.threadID,
            title: thread.title,
            updatedAt: thread.updatedAt
        })));

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "failed to fetch threads" });
    }
});


// GET SINGLE THREAD
router.get("/thread/:threadID", requireAuth, async (req, res) => {

    const { threadID } = req.params;

    try {

        const thread = await Thread.findOne({
            userId: req.user.id,
            $or: [
                { threadID },
                { threadId: threadID }
            ]
        });

        if (!thread) {
            return res.status(404).json({
                error: "thread not found"
            });
        }

        res.status(200).json(thread.messages);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            error: "failed to fetch thread"
        });
    }
});


// DELETE THREAD
router.delete("/thread/:threadID", requireAuth, async (req, res) => {

    const { threadID } = req.params;

    try {

        const deleted = await Thread.findOneAndDelete({
            userId: req.user.id,
            $or: [
                { threadID },
                { threadId: threadID }
            ]
        });

        if (!deleted) {
            return res.status(404).json({
                error: "thread not found"
            });
        }

        res.status(200).json({
            success: "thread deleted successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            error: "failed to delete thread"
        });
    }
});


// CHAT ROUTE
router.post("/chat", requireAuth, async (req, res) => {

    const threadID = req.body.threadID || req.body.threadId;
    const { message } = req.body;

    // validation
    if (!threadID || !message) {
        return res.status(400).json({
            error: "missing required fields"
        });
    }

    try {
        const reply = await getGroqAPIResponse(message);

        if (Thread.db.readyState !== 1) {
            console.log("Skipping chat save because DB is not connected");
            return res.status(200).json({
                reply
            });
        }

        let thread = await Thread.findOne({
            userId: req.user.id,
            $or: [
                { threadID },
                { threadId: threadID }
            ]
        });

        // CREATE NEW THREAD
        if (!thread) {

            thread = new Thread({
                userId: req.user.id,
                threadID,
                threadId: threadID,
                title: message,
                messages: [
                    {
                        role: "user",
                        content: message
                    }
                ]
            });

        }

        // EXISTING THREAD
        else {
            thread.threadId = thread.threadId || thread.threadID || threadID;

            thread.messages.push({
                role: "user",
                content: message
            });
        }

        // SAVE AI MESSAGE
        thread.messages.push({
            role: "assistant",
            content: reply
        });

        // update timestamp
        thread.updatedAt = new Date();

        await thread.save();

        res.status(200).json({
            reply
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            error: err.message || "something went wrong"
        });
    }
});

export default router;
