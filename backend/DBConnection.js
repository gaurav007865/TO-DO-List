const mongoose = require("mongoose");

const dbConnection = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            console.warn("⚠️  Missing MONGODB_URI. Server will still start, but DB features won't work.");
            return; // Skip DB connection to allow server to run
        }
        await mongoose.connect(mongoUri);
        console.log("✅ MongoDB Connected");
    } catch (err) {
        console.error(" MongoDB Connection Error:", err);
        process.exit(1);
    }
};

module.exports = dbConnection;