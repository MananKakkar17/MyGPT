import express from "express";
import User from "../models/user.js";
import { createToken, hashPassword, verifyPassword } from "../utils/auth.js";

const router = express.Router();

const cleanUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role
});

router.post("/auth/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email, and password are required" });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({ error: "An account already exists with this email" });
        }

        const user = await User.create({
            name,
            email,
            password: hashPassword(password)
        });

        res.status(201).json({
            user: cleanUser(user),
            token: createToken(user)
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message || "Registration failed" });
    }
});

router.post("/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    try {
        const user = await User.findOne({ email });

        if (!user || !verifyPassword(password, user.password)) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        res.status(200).json({
            user: cleanUser(user),
            token: createToken(user)
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message || "Login failed" });
    }
});

export default router;
