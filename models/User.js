// ============================================================
// User Model
// ============================================================
// This file defines the Mongoose schema and model for a User.
// The schema describes the shape of documents in the "users"
// collection in MongoDB.
// ============================================================

const mongoose = require("mongoose");

// ----- Schema Definition -----
// Each field is given a type and validation rules where appropriate.
const userSchema = new mongoose.Schema(
  {
    // User's full name — required string
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // User's email address — required, unique, lowercased
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // User's age — optional number, must be a positive integer
    age: {
      type: Number,
      min: [0, "Age must be a positive number"],
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamp fields
    timestamps: true,
  }
);

// ----- Model Export -----
// mongoose.model("User", userSchema) compiles the schema into a
// Model class and maps it to the "users" collection (Mongoose
// automatically lowercases and pluralises the model name).
module.exports = mongoose.model("User", userSchema);
