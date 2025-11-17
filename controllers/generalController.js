const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const mailgun = require("mailgun.js");

const mg = mailgun.client({
    username: 'api',
    key: process.env.MAILGUN_API_KEY
});

// Home route
router.get("/", (req, res) => {
    const mealkitUtil = require("../modules/mealkit-util");
    const allMealKits = mealkitUtil.getAllMealKits();
    const featuredMealKits = mealkitUtil.getFeaturedMealKits(allMealKits);
    
    res.render("general/home", { 
        title: "FreshPlate - Delicious Meals Delivered",
        featuredMealKits 
    });
});

// Registration form
router.get("/sign-up", (req, res) => {
    res.render("general/sign-up", { 
        title: "Sign Up - FreshPlate",
        errors: [],
        formData: {}
    });
});

// Registration processing
router.post("/sign-up", async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const errors = [];
    const formData = { firstName, lastName, email };

    // Validation
    if (!firstName || firstName.trim() === "") errors.push("First name is required");
    if (!lastName || lastName.trim() === "") errors.push("Last name is required");
    if (!email || email.trim() === "") errors.push("Email is required");
    if (!password || password.trim() === "") errors.push("Password is required");

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
        errors.push("Please enter a valid email address");
    }

    // Password validation regex
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,12}$/;
    if (password && !passwordRegex.test(password)) {
        errors.push("Password must be 8-12 characters with at least one uppercase, lowercase, number, and symbol");
    }

    if (errors.length > 0) {
        return res.render("general/sign-up", {
            title: "Sign Up - FreshPlate",
            errors,
            formData
        });
    }

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            errors.push("An account with this email already exists");
            return res.render("general/sign-up", {
                title: "Sign Up - FreshPlate",
                errors,
                formData
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create new user
        const newUser = new User({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password: hashedPassword,
            role: "customer" // Default role
        });

        await newUser.save();

        // Send welcome email
        try {
            await mg.messages.create(process.env.MAILGUN_DOMAIN, {
                from: `FreshPlate <mailgun@${process.env.MAILGUN_DOMAIN}>`,
                to: [email],
                subject: "Welcome to FreshPlate!",
                text: `Hi ${firstName},

Welcome to FreshPlate! We're excited to have you on board.

Thank you for registering with our meal kit delivery service. Get ready to enjoy delicious, chef-designed meals delivered right to your door.

Best regards,
YOUR NAME
FreshPlate Team`
            });
        } catch (emailError) {
            console.log("Email sending failed:", emailError);
        }

        // Redirect to welcome page
        res.redirect("/welcome");
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).render("general/error", {
            title: "Server Error",
            statusCode: 500,
            errorMessage: "An error occurred during registration. Please try again."
        });
    }
});

// Login form
router.get("/log-in", (req, res) => {
    res.render("general/log-in", {
        title: "Log In - FreshPlate",
        errors: [],
        formData: {}
    });
});

// Login processing
router.post("/log-in", async (req, res) => {
    const { email, password, accountType } = req.body;
    const errors = [];
    const formData = { email, accountType };

    // Validation
    if (!email || email.trim() === "") errors.push("Email is required");
    if (!password || password.trim() === "") errors.push("Password is required");
    if (!accountType) errors.push("Please select an account type");

    if (errors.length > 0) {
        return res.render("general/log-in", {
            title: "Log In - FreshPlate",
            errors,
            formData
        });
    }

    try {
        // Find user
        const user = await User.findOne({ email: email.trim() });
        
        if (!user) {
            errors.push("Invalid email or password");
            return res.render("general/log-in", {
                title: "Log In - FreshPlate",
                errors,
                formData
            });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            errors.push("Invalid email or password");
            return res.render("general/log-in", {
                title: "Log In - FreshPlate",
                errors,
                formData
            });
        }

        // Check role
        if (user.role !== accountType) {
            errors.push(`This email is registered as a ${user.role}, not ${accountType}`);
            return res.render("general/log-in", {
                title: "Log In - FreshPlate",
                errors,
                formData
            });
        }

        // Create session
        req.session.user = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role
        };

        // Redirect based on role
        if (user.role === "dataClerk") {
            res.redirect("/mealkits/list");
        } else {
            res.redirect("/cart");
        }
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).render("general/error", {
            title: "Server Error",
            statusCode: 500,
            errorMessage: "An error occurred during login. Please try again."
        });
    }
});

// Welcome page
router.get("/welcome", (req, res) => {
    res.render("general/welcome", {
        title: "Welcome - FreshPlate"
    });
});

// Shopping cart 
router.get("/cart", (req, res) => {
    if (!req.session.user) {
        return res.status(401).render("general/error", {
            title: "Unauthorized",
            statusCode: 401,
            errorMessage: "You must be logged in as a customer to view this page."
        });
    }

    if (req.session.user.role !== "customer") {
        return res.status(401).render("general/error", {
            title: "Unauthorized",
            statusCode: 401,
            errorMessage: "You are not authorized to view this page."
        });
    }

    res.render("general/cart", {
        title: "Shopping Cart - FreshPlate",
        user: req.session.user
    });
});

// Logout
router.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
        }
        res.redirect("/log-in");
    });
});

module.exports = router;