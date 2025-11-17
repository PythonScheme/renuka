const express = require("express");
const router = express.Router();

// On the menu page
router.get("/", (req, res) => {
    const mealkitUtil = require("../modules/mealkit-util");
    const allMealKits = mealkitUtil.getAllMealKits();
    const categorizedMealKits = mealkitUtil.getMealKitsByCategory(allMealKits);
    
    res.render("mealkits/on-the-menu", {
        title: "On The Menu - FreshPlate",
        categorizedMealKits
    });
});

// Meal kits list (protected - data clerks only)
router.get("/list", (req, res) => {
    if (!req.session.user) {
        return res.status(401).render("general/error", {
            title: "Unauthorized",
            statusCode: 401,
            errorMessage: "You must be logged in as a data clerk to view this page."
        });
    }

    if (req.session.user.role !== "dataClerk") {
        return res.status(401).render("general/error", {
            title: "Unauthorized",
            statusCode: 401,
            errorMessage: "You are not authorized to view this page."
        });
    }

    res.render("mealkits/list", {
        title: "Meal Kits List - FreshPlate",
        user: req.session.user
    });
});

module.exports = router;