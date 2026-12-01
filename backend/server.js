require("dotenv").config();
const connectToDb = require("./src/config/database.js");
const app = require("./src/app.js");

const PORT = process.env.PORT || 3000;

async function startServer() {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from backend/.env");
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing from backend/.env");
    await connectToDb();
    app.listen(PORT, () => console.log(`Interprep API is running on port ${PORT}`));
}

startServer().catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exit(1);
});
