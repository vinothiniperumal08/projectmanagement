const express = require("express");
const router = express.Router();

const Project = require("../models/Project");
const auth = require("../middleware/authMiddleware");

// Create project
router.post("/", auth, async (req, res) => {
    try {
        const { title, description } = req.body;

        const project = await Project.create({
            title,
            description,
            owner: req.user.id,
            members: [req.user.id]
        });

        res.status(201).json(project);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View my projects
router.get("/", auth, async (req, res) => {
    try {
        const projects = await Project.find({
            members: req.user.id
        })
        .populate("owner", "name email")
        .populate("members", "name email");

        res.json(projects);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a member by email
router.post("/:id/members", auth, async (req, res) => {
    try {
        const User = require("../models/User");
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Only the project owner can add members"
            });
        }

        const member = await User.findOne({
            email: req.body.email
        });

        if (!member) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        project.members.addToSet(member._id);
        await project.save();

        res.json({
            message: "Member added",
            project
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;