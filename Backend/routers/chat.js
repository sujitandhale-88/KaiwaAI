import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import authMiddleware from "../middleware/authMiddleware.js"
import jwt from "jsonwebtoken";

const router = express.Router();

router.post("/test", async(req, res) => {
    try {
        const thread = new Thread({
            threadID: "abc2",
            title: "Testing new thread2",
        });

        const response = await thread.save();
        res.send(response);
    } catch (error) {
        console.log(error);
        res.status(500).json(error, "Failed to save in DB");
    }
});

// FETCH USER THREADS
router.get("/thread", authMiddleware, async (req, res) => {

    try {
        const threads = await Thread.find({ user: req.user.id }).sort({ updatedAt: -1 });
        // descending order of updatedAt...most recent data on top
        res.json(threads);
    } catch (error) {
        console.log(error);
        res.status(500).json(error, "Failed to fetch thread");
    }
});

// FETCH SINGLE THREAD
// get one specific thread all messages based on threadID
router.get("/thread/:threadID", authMiddleware, async(req, res) => {
    const { threadID } = req.params;

    try {
        const thread = await Thread.findOne({ threadID, user: req.user.id });

        if(!thread) {
            return res.status(404).json({error: "Thread not found"});
        }

        res.json(thread.messages);
    } catch (error) {
        console.log(error);
        res.status(500).json(error, "Failed to fetch chat");
    }
});

router.delete("/thread/:threadID", authMiddleware, async (req, res) => {
    const { threadID } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({ threadID, user: req.user.id });

        if(!deletedThread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.status(200).json({ success: "Thread deleted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json(error, "Failed to delete thread");
    }
});

router.post("/chat", async (req, res) => {  
    const { threadID, message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "Message required" });
    }

    // Detect user (optional)
    let userId = null;
    const authHeader = req.headers.authorization;

    if (authHeader) {
        try {
            const token = authHeader.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            userId = decoded.id;
        } catch {
            userId = null;
        }
    }

    // Get AI reply
    const assistantReply = await getOpenAIAPIResponse(message);

    // ✅ SAVE ONLY IF LOGGED IN
    if (userId) {
        let thread = await Thread.findOne({ threadID, user: userId });

        if (!thread) {
        thread = new Thread({
            threadID,
            user: userId,
            title: message,
            messages: [{ role: "user", content: message }]
        });
        } else {
        thread.messages.push({ role: "user", content: message });
        }

        thread.messages.push({
        role: "assistant",
        content: assistantReply
        });

        thread.updatedAt = new Date();
        await thread.save();
    }

    // Guest or user → AI reply
    res.json({ reply: assistantReply });
});

export default router;