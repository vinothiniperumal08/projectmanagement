const express = require("express");
const router = express.Router();

const Comment = require("../models/Comment");
const Task = require("../models/Task");
const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");

// Add comment
router.post("/:taskId", auth, async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findById(task.project);

        const isMember = project.members.some(
            id => id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const comment = await Comment.create({
            task: task._id,
            user: req.user.id,
            message: message.trim()
        });

        res.status(201).json(comment);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View task comments
router.get("/:taskId", auth, async (req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findById(task.project);

        const isMember = project.members.some(
            id => id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const comments = await Comment.find({
            task: task._id
        })
        .populate("user", "name")
        .sort({ createdAt: 1 });

        res.json(comments);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;