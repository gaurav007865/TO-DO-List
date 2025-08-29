const mongoose = require("mongoose");
const { Schema } = mongoose;

const TaskSchema = new Schema({
    email: {
        type: String,
        required: true
    },
    task: {
        type: String,
        required: true
    },
    dueDate: String,
    priority: String,
    isCompleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

const Task = mongoose.model("Task", TaskSchema);
module.exports = Task;