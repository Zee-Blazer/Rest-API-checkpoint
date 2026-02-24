// ============================================================
// server.js — Main Express Server
// ============================================================
// This file:
//   1. Loads environment variables from config/.env
//   2. Connects to MongoDB via Mongoose
//   3. Launches an Express HTTP server
//   4. Exposes four REST API routes for the User resource:
//        GET    /users        → Return all users
//        POST   /users        → Add a new user
//        PUT    /users/:id    → Edit a user by ID
//        DELETE /users/:id    → Remove a user by ID
// ============================================================

// ----- Load Environment Variables -----
// dotenv reads the key=value pairs from config/.env and injects
// them into process.env so they can be used throughout the app.
require("dotenv").config({ path: "./config/.env" });

// ----- Dependencies -----
const express = require("express");
const mongoose = require("mongoose");

// Import the User model defined in models/User.js
const User = require("./models/User");

// ----- App Initialisation -----
const app = express();

// Parse incoming JSON request bodies (needed for POST / PUT)
app.use(express.json());

// ----- Database Connection -----
// Use the MONGO_URI variable defined in config/.env.
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅  Connected to MongoDB successfully");
  })
  .catch((err) => {
    console.error("❌  MongoDB connection error:", err.message);
    process.exit(1); // Exit the process if the DB connection fails
  });

// ============================================================
// ROUTES
// ============================================================

// ------------------------------------------------------------
// GET /users
// Returns a JSON array of ALL users stored in the database.
// ------------------------------------------------------------
app.get("/users", async (req, res) => {
  try {
    // User.find() with no filter retrieves every document in the
    // "users" collection.
    const users = await User.find();

    // Respond with the array (200 OK is the default status)
    res.status(200).json(users);
  } catch (error) {
    // If anything goes wrong (e.g. DB is unreachable), send 500
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
});

// ------------------------------------------------------------
// POST /users
// Creates and saves a new user using the data sent in the
// request body: { name, email, age }
// ------------------------------------------------------------
app.post("/users", async (req, res) => {
  try {
    // Destructure the expected fields from the request body
    const { name, email, age } = req.body;

    // Create a new User document (no DB write yet)
    const newUser = new User({ name, email, age });

    // .save() validates the data against the schema, then inserts
    // the document into MongoDB.
    const savedUser = await newUser.save();

    // 201 Created — return the newly created document
    res.status(201).json(savedUser);
  } catch (error) {
    // 400 Bad Request if validation fails (e.g. missing required field)
    res.status(400).json({ message: "Error creating user", error: error.message });
  }
});

// ------------------------------------------------------------
// PUT /users/:id
// Updates an existing user identified by :id.
// Accepts a partial or full body: { name, email, age }
// ------------------------------------------------------------
app.put("/users/:id", async (req, res) => {
  try {
    // req.params.id contains the dynamic segment from the URL
    const { id } = req.params;

    // findByIdAndUpdate():
    //   - 1st arg : the document's _id to look up
    //   - 2nd arg : the fields to update (from the request body)
    //   - 3rd arg : options
    //       new:true     → return the updated document (not the old one)
    //       runValidators → re-run schema validators on the new values
    const updatedUser = await User.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    // If no document was found with that ID, return 404
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return the updated user document
    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: "Error updating user", error: error.message });
  }
});

// ------------------------------------------------------------
// DELETE /users/:id
// Removes a single user identified by :id from the database.
// ------------------------------------------------------------
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // findByIdAndDelete() finds the document by _id and deletes it
    // in one atomic operation.
    const deletedUser = await User.findByIdAndDelete(id);

    // If no document matched the given ID, the user didn't exist
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return a success message along with the deleted document
    res.status(200).json({
      message: "User deleted successfully",
      deletedUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error: error.message });
  }
});

// ============================================================
// START SERVER
// ============================================================
// Read the PORT from the environment (set in config/.env),
// falling back to 3000 if it isn't defined.
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀  Server is running on http://localhost:${PORT}`);
});
