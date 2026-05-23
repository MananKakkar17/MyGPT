import { verifyToken } from "../utils/auth.js";

const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: "Authentication required" });
    }

    try {
        req.user = verifyToken(token);
        next();
    } catch (err) {
        res.status(401).json({ error: err.message });
    }
};

export default requireAuth;
