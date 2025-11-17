/*********************************************************************************
* WEB322 – Assignment 2
* I declare that this assignment is my own work in accordance with Seneca Academic Policy.
* No part of this assignment has been copied manually or electronically from any other source
* (including web sites) or distributed to other students.
*
* Name: Renuka Gurung
* Student ID: 171840234
* Date: November 14, 2025
* Course: WEB322 NEE
*
********************************************************************************/

require('dotenv').config();
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const bodyParser = require("body-parser");
const session = require("express-session");
const mongoose = require("mongoose");
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Import controllers
const generalController = require("./controllers/generalController");
const mealkitsController = require("./controllers/mealkitsController");

// Middleware
app.use(express.static("public"));
app.use(expressLayouts);
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || "freshplate-secret-key-2025",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Set template engine
app.set("view engine", "ejs");
app.set("layout", "layouts/main");
app.set("views", path.join(__dirname, "views")); // Explicitly set views directory

// Make user data available to all views
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    next();
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/web322", {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log("MongoDB connection error:", err));

// Routes - USE CONTROLLERS
app.use("/", generalController);
app.use("/mealkits", mealkitsController);

// 404 handler
app.use((req, res) => {
    res.status(404).render("general/error", {
        title: "Page Not Found",
        statusCode: 404,
        errorMessage: "The page you're looking for doesn't exist."
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});