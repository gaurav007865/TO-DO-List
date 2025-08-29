require("dotenv").config();
const express = require("express");
const dbConnection = require("./DBConnection.js");
const cors = require("cors");
const User = require("./userschema.js");
const Task = require("./taskschema.js");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

// If DB is not configured, allow server to run but block DB-dependent routes
function requireDb(req, res, next) {
    if (!process.env.MONGODB_URI) {
        return res.status(503).json({ message: "Database not configured. Set MONGODB_URI and restart the server." });
    }
    next();
}

app.get("/", (req, res) => {
    return res.send("API Working ✅");
});

app.post("/signup", requireDb, async (req, res) => {
    try {
        const { email, password } = req.body;
        const existing = await User.findOne({ email });

        if (existing) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hash = bcrypt.hashSync(password, 10);
        await User.create({ email, password: hash });

        return res.json({ message: "Signup successful" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error" });
    }
});

app.post("/login", requireDb, async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(400).json({ message: "User not found" });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(400).json({ message: "Incorrect password" });

        return res.json({ message: "Login successful", email });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error" });
    }
});

app.post("/addTask", requireDb, async (req, res) => {
    try {
        const { email, task, dueDate, priority } = req.body;
        const newTask = await Task.create({ email, task, dueDate, priority });
        res.json({ message: "Task added", task: newTask });
    } catch (err) {
        res.status(500).json({ message: "Failed to add task" });
    }
});

app.post("/getTasks", requireDb, async (req, res) => {
    try {
        const { email } = req.body;
        const tasks = await Task.find({ email });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch tasks" });
    }
});

app.post("/toggleTask", requireDb, async (req, res) => {
    try {
        const { id } = req.body;
        const task = await Task.findById(id);
        if (!task) return res.status(404).json({ message: "Task not found" });
        task.isCompleted = !task.isCompleted;
        await task.save();
        res.json({ message: "Task updated", task });
    } catch (err) {
        res.status(500).json({ message: "Failed to update task" });
    }
});


app.post("/deleteTask", requireDb, async (req, res) => {
    try {
        const { id } = req.body;
        await Task.findByIdAndDelete(id);
        res.json({ message: "Task deleted" });
    } catch (err) {
        res.status(500).json({ message: "Failed to delete task" });
    }
});

async function main() {
    try {
        await dbConnection();
        // Seed a hardcoded default user if missing
        try {
            const defaultEmail = "gaurav";
            const defaultPassword = "123";
            const existingSeed = await User.findOne({ email: defaultEmail });
            if (!existingSeed) {
                const hash = bcrypt.hashSync(defaultPassword, 10);
                await User.create({ email: defaultEmail, password: hash });
                console.log("👤 Seeded default user: gaurav / 123");
            }
        } catch (seedErr) {
            console.error("User seed error:", seedErr);
        }
        app.listen(PORT, () => {
            console.log(`\u{1F680} Server running at http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Server startup error:", err);
    }
}

main();
