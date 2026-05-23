import crypto from "crypto";

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SECRET = process.env.JWT_SECRET || process.env.AUTH_SECRET || "dev-secret-change-me";

const base64Url = (value) => Buffer.from(value).toString("base64url");

const sign = (value) => {
    return crypto
        .createHmac("sha256", SECRET)
        .update(value)
        .digest("base64url");
};

export const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return `${salt}:${hash}`;
};

export const verifyPassword = (password, storedPassword) => {
    const [salt, originalHash] = storedPassword.split(":");
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(originalHash, "hex"));
};

export const createToken = (user) => {
    const payload = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        exp: Date.now() + TOKEN_TTL_MS
    };
    const encodedPayload = base64Url(JSON.stringify(payload));
    return `${encodedPayload}.${sign(encodedPayload)}`;
};

export const verifyToken = (token) => {
    const [encodedPayload, signature] = token.split(".");

    if (!encodedPayload || !signature || signature !== sign(encodedPayload)) {
        throw new Error("Invalid token");
    }

    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));

    if (payload.exp < Date.now()) {
        throw new Error("Token expired");
    }

    return payload;
};
