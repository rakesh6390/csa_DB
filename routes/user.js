// Import express module 
// let express = require('express');
// Create a new Router instance for user routes
// let router = express.Router();

// Import Router from express module
const { Router } = require("express");
const { userModel } = require("../db");
const jwt = require ("jsonwebtoken");
const {JWT_USER_PASSWORD} = require("../config");
const bcrypt = require("bcrypt");
const { userMiddleware } = require("../middleware.js/user");

// Create a new Router instance for user routes
const userRouter = Router();


// Define the user routes for signup 
userRouter.post("/signup",userMiddleware, async function (req, res) {
    const {email,password,firstName,lastName} = req.body;

     const hashedPassword = await bcrypt.hash(password,10);

    await userModel.create({
        email:email,
        password:hashedPassword,
        firsrName:firstName,
        lastName:lastName
    })
    res.json({
        message: "Signup endpoint!",
    });
})

// Define the user routes for signin 
userRouter.post("/signin",userMiddleware, async function (req, res) {
    const { email,password} = req.body;

    const user = await userModel.findOne({
        email:email
    });
    const passwordMatch = await bcrypt.compare(password, user.password);

    if(passwordMatch){
        const token = jwt.sign({
            id: user._id },JWT_USER_PASSWORD);
            res.json({
                token: token
            })
    } else {
        res.status(403).json({
            message: "Incorrect credentials"
        })
    }
})

// Define the user routes for purchases made by the user
userRouter.get("/purchases", userMiddleware, async function (req, res) {
    // Get the userId from the request object set by the userMiddleware
    const userId = req.userId;
    // Find all purchase records associated with the authenticated userId
    const purchases = await purchaseModel.find({
        userId: userId, // Querying purchases by user ID
    });
    // If no purchases are found, return a 404 error response to the client
    if (!purchases) {
        return res.status(404).json({
            message: "No purchases found", // Error message for no purchases found
        });
    }
    // If purchases are found, extract the courseIds from the found purchases
    const purchasesCourseIds = purchases.map((purchase) => purchase.courseId);
    // Find all course details associated with the courseIds
    const coursesData = await courseModel.find({
        _id: { $in: purchasesCourseIds }, // Querying courses using the extracted course IDs
    });
    // Send the purchases and corresponding course details back to the client
    res.status(200).json({
        purchases, // Include purchase data in the response
        coursesData, // Include course details in the response
    });
});

// Export the userRouter so that it can be used in other files
module.exports = {
    userRouter: userRouter,
};