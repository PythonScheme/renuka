const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["customer", "dataClerk"],
        default: "customer"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create index for email
userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model("User", userSchema, "users");