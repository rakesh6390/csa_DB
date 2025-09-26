const { Router } = require("express");

// Create a new Router instance for admin routes
const adminRouter = Router();

const { adminModel } = require("../db");
const jwt = require ("jsonwebtoken");

const bcrypt = require('bcrypt');
const {JWT_ADMIN_PASSWORD} = require("../config");
const {adminMiddleware} = require("../middleware.js/admin");

adminRouter.post("/signup", async function (req, res) {
    const {email,password,firstName,lastName} = req.body;

     const hashedPassword = await bcrypt.hash(password,10);

    await adminModel.create({
        email:email,
        password:hashedPassword,
        firsrName:firstName,
        lastName:lastName
    })
    res.json({
        message: "Signup endpoint!",
    });
})

// Define the admin routes for signin 
adminRouter.post("/signin", async function (req, res) {
    const { email,password} = req.body;

    const admin = await adminModel.findOne({
        email:email
    });
    const passwordMatch = await bcrypt.compare(password, admin.password);

    if(passwordMatch){
        const token = jwt.sign({
            id: admin._id },JWT_ADMIN_PASSWORD);
            res.json({
                token: token
            })
    } else {
        res.status(403).json({
            message: "Incorrect credentials"
        })
    }
})

// Define the admin routes for creating a course 
adminRouter.post("/course",adminMiddleware, async function (req, res) {
    const adminId = req.userId;

    const {title,description,imageUrl,price}= req.body;

    const course = await courseModel.create({
       title : title,
       description:description,
       imageUrl:imageUrl,
       price:price,
       creatorId:adminId
    })
    res.json({
        message: "Course endpoint",
    });
});

adminRouter.put("/course", async function (req, res) {
     const adminId = req.adminId;
     const { courseId, title, description, imageUrl, price } = req.body;
    const course = await courseModel.findOne({
        _id: courseId, 
        creatorId: adminId, 
    });
    if (!course) {
        return res.status(404).json({
            message: "Course not found!", 
        });
    }
    await courseModel.updateOne(
        {
            _id: courseId, 
            creatorId: adminId,
        },
        { 
            title: title || course.title, // Update title if provided, otherwise keep the existing title
            description: description || course.description, // Update description if provided, otherwise keep the existing description
            imageUrl: imageUrl || course.imageUrl, // Update imageUrl if provided, otherwise keep the existing imageUrl
            price: price || course.price, // Update price if provided, otherwise keep the existing price
         } 
    );
    res.status(200).json({
        message: "Course updated!", 
    });
});

adminRouter.delete("/course", adminMiddleware, async function (req, res) {
    const adminId = req.adminId;
    const { courseId } = req.body;

    if (!courseId ) {
        return res.status(400).json({
            message: "Invalid courseId"
        });
    }
    const course = await courseModel.findOne({
        _id: courseId,
        creatorId: adminId
    });

    if (!course) {
        return res.status(404).json({
            message: "Course not found!"
        });
    }

    await courseModel.deleteOne({
        _id: courseId,
        creatorId: adminId
    });

    res.status(200).json({
        message: "Course deleted!"
    });
});


adminRouter.get("/course/bulk", adminMiddleware, async function (req, res) {
    // Get the adminId from the request object
    const adminId = req.adminId;

    const courses = await courseModel.find({
        creatorId: adminId,
    });
    res.status(200).json({
        courses: courses,
    });
});

// Export the adminRouter so that it can be used in other files
module.exports = {
    adminRouter: adminRouter,
};