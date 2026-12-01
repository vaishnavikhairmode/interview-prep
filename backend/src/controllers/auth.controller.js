const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

const createToken = (user) => jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
);

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email });

async function registerUserController(req, res) {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!username || !email || !password) {
        return res.status(400).json({ message: "Please provide username, email and password." });
    }
    if (username.length < 3 || username.length > 30) {
        return res.status(400).json({ message: "Username must be between 3 and 30 characters." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Please provide a valid email address." });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const existing = await userModel.findOne({ $or: [
        { username: { $regex: `^${username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
        { email }
    ] });
    if (existing) {
        const sameEmail = existing.email === email;
        return res.status(409).json({ message: sameEmail ? "An account already exists with this email." : "This username is already taken. Please choose another." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.create({ username, email, password: passwordHash });
    // Registration creates the account only. The user signs in separately.
    res.status(201).json({ message: "Account created successfully. Please log in.", user: publicUser(user) });
}

async function loginUserController(req, res) {
    const identifier = String(req.body.identifier || "").trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
        return res.status(400).json({
            message: "Please enter your username or email and password."
        });
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);

    const user = await userModel.findOne(
        isEmail
            ? { email: identifier.toLowerCase() }
            : {
                username: {
                    $regex: `^${identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                    $options: "i"
                }
            }
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
            message: "Invalid username/email or password."
        });
    }

    const token = createToken(user);

    return res.status(200).json({
        message: "Logged in successfully.",
        token,
        user: publicUser(user)
    });
}



async function logoutUserController(req, res) {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : req.cookies?.token;
    if (token) {
        await tokenBlacklistModel.updateOne({ token }, { $setOnInsert: { token } }, { upsert: true });
    }
    res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
    return res.status(200).json({ message: "Logged out successfully." });
}

async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User account not found." });
    return res.status(200).json({ message: "User details fetched successfully.", user: publicUser(user) });
}

module.exports = { registerUserController, loginUserController, logoutUserController, getMeController };
