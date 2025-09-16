require("dotenv").config();
const express = require("express");

// Import Routers
const { userRouter } = require("./routes/user");
const { courseRouter } = require("./routes/course");
const { adminRouter } = require("./routes/admin");

// Import DB connection + models (just to ensure connection initializes)
require("./db");

const app = express();

// Middleware for parsing JSON
app.use(express.json());

// Routes
app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/course", courseRouter);

// Start Server
app.listen(3000, () => {
  console.log("Server listening on port 3000");
});
