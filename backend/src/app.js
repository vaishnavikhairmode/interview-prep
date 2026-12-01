const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((value) => value.trim());

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.status(200).json({ status: "ok", message: "Interprep API is running." }));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/interview", require("./routes/interview.routes"));

app.use((err, req, res, next) => {
    console.error("API error:", err.message);
    if (err.name === "MulterError") {
        const message = err.code === "LIMIT_FILE_SIZE" ? "Resume must be 5MB or smaller." : err.message;
        return res.status(400).json({ message });
    }
    if (err.message?.includes("Please upload your resume as a PDF")) {
        return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0];
        return res.status(409).json({ message: field === "username" ? "This username is already taken." : "An account already exists with this email." });
    }
    return res.status(err.status || 500).json({ message: err.status && err.status < 500 ? err.message : "Something went wrong. Please try again." });
});

module.exports = app;
