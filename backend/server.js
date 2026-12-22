
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Temporary complaint storage
let complaints = [];
let id = 1;

// Home route
app.get("/", (req, res) => {
    res.send("Complaint Management Backend is Running!");
});

// Get all complaints
app.get("/complaints", (req, res) => {
    res.json(complaints);
});

// Submit complaint
app.post("/complaints", (req, res) => {
    const { name, subject, description } = req.body;

    if (!name || !subject || !description) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const complaint = {
        id: id++,
        name,
        subject,
        description,
        status: "Pending"
    };

    complaints.push(complaint);

    res.json({
        message: "Complaint submitted successfully",
        complaint
    });
});

// Update complaint status
app.put("/complaints/:id", (req, res) => {
    const complaint = complaints.find(
        c => c.id === Number(req.params.id)
    );

    if (!complaint) {
        return res.status(404).json({
            message: "Complaint not found"
        });
    }

    complaint.status = req.body.status;

    res.json({
        message: "Complaint status updated"
    });
});

// Delete complaint
app.delete("/complaints/:id", (req, res) => {
    complaints = complaints.filter(
        c => c.id !== Number(req.params.id)
    );

    res.json({
        message: "Complaint deleted successfully"
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
