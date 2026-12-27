const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/comments", require("./routes/commentRoutes"));

app.get("/api", (req, res) => {
    res.json({ message: "Welcome to TaskFlow API" });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected!");

        app.listen(5000, () => {
            console.log("TaskFlow running at http://localhost:5000");
        });
    })
    .catch(error => {
        console.log("Database error:", error.message);
    });