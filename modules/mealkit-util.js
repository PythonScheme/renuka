const mealkits = [
    {
        title: "Sautéed Ground Pork over Jasmine Rice",
        includes: "Toasted Peanuts & Quick-Pickled Cucumber Salad",
        description: "Gingery pork, crunchy cucumbers, and toasty peanuts.",
        category: "Classic Meals",
        price: 19.99,
        cookingTime: 25,
        servings: 2,
        imageUrl: "/images/pork-rice.jpg",
        featuredMealKit: true
    },
    {
        title: "Creamy Mushroom Pasta",
        includes: "Fresh Parmesan & Garlic Bread",
        description: "Rich and creamy pasta with wild mushrooms.",
        category: "Classic Meals",
        price: 17.99,
        cookingTime: 20,
        servings: 2,
        imageUrl: "/images/mushroom-pasta.jpg",
        featuredMealKit: true
    },
    {
        title: "BBQ Chicken Pizza",
        includes: "Pizza Dough & Red Onions",
        description: "Homemade pizza with tangy BBQ sauce.",
        category: "Classic Meals",
        price: 21.99,
        cookingTime: 30,
        servings: 2,
        imageUrl: "/images/bbq-pizza.jpg",
        featuredMealKit: false
    },
    {
        title: "Beef Tacos",
        includes: "Taco Shells & Fresh Salsa",
        description: "Spicy ground beef tacos with all the fixings.",
        category: "Classic Meals",
        price: 18.99,
        cookingTime: 15,
        servings: 2,
        imageUrl: "/images/beef-tacos.jpg",
        featuredMealKit: true
    },
    {
        title: "Vegan Buddha Bowl",
        includes: "Quinoa & Roasted Vegetables",
        description: "Nutritious plant-based bowl with tahini dressing.",
        category: "Vegan Meals",
        price: 16.99,
        cookingTime: 25,
        servings: 2,
        imageUrl: "/images/buddha-bowl.jpg",
        featuredMealKit: false
    },
    {
        title: "Thai Green Curry",
        includes: "Coconut Milk & Jasmine Rice",
        description: "Aromatic curry with vegetables and tofu.",
        category: "Vegan Meals",
        price: 19.99,
        cookingTime: 20,
        servings: 2,
        imageUrl: "/images/green-curry.jpg",
        featuredMealKit: false
    }
];

function getAllMealKits() {
    return mealkits;
}

function getFeaturedMealKits(mealkitsArray) {
    return mealkitsArray.filter(meal => meal.featuredMealKit);
}

function getMealKitsByCategory(mealkitsArray) {
    const categories = {};
    
    mealkitsArray.forEach(meal => {
        if (!categories[meal.category]) {
            categories[meal.category] = [];
        }
        categories[meal.category].push(meal);
    });
    
    return Object.keys(categories).map(categoryName => ({
        categoryName,
        mealKits: categories[categoryName]
    }));
}

module.exports = {
    getAllMealKits,
    getFeaturedMealKits,
    getMealKitsByCategory
};