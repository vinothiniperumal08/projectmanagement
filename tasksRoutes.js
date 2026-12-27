const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");

// Create task
router.post("/", auth, async (req, res) => {
    try {
        const {
            title,
            description,
            project,
            assignedTo,
            dueDate
        } = req.body;

        const projectData = await Project.findById(project);

        if (!projectData) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = projectData.members.some(
            id => id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a project member"
            });
        }

        if (assignedTo) {
            const isAssignedMember = projectData.members.some(
                id => id.toString() === assignedTo
            );

            if (!isAssignedMember) {
                return res.status(400).json({
                    message: "Assignee must be a project member"
                });
            }
        }

        const task = await Task.create({
            title,
            description,
            project,
            assignedTo,
            dueDate
        });

        res.status(201).json(task);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get tasks in a project
router.get("/project/:projectId", auth, async (req, res) => {
    try {
        const project = await Project.findById(
            req.params.projectId
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            id => id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const tasks = await Task.find({
            project: req.params.projectId
        })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

        res.json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update task status
router.patch("/:id/status", auth, async (req, res) => {
    try {
        const { status } = req.body;

        const allowed = ["To Do", "In Progress", "Completed"];

        if (!allowed.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        const task = await Task.findById(req.params.id);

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

        task.status = status;
        await task.save();

        res.json({
            message: "Task status updated",
            task
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;