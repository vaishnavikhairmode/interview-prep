const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
    const authorization = req.headers.authorization || "";
    const bearerToken = authorization.startsWith("Bearer ")
        ? authorization.slice(7).trim()
        : null;
    const token = bearerToken || req.cookies?.token;

    if (!token) {
        return res.status(401).json({ message: "Please log in to continue." });
    }

    try {
        const isTokenBlacklisted = await tokenBlacklistModel.exists({ token });
        if (isTokenBlacklisted) {
            return res.status(401).json({ message: "Session expired. Please log in again." });
        }

        req.user = jwt.verify(token, process.env.JWT_SECRET);
        req.authToken = token;
        return next();
    } catch (err) {
        return res.status(401).json({ message: "Your session is invalid or expired. Please log in again." });
    }
}

module.exports = { authUser };
