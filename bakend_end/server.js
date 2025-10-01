const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const userRoutes=require("./Route/router")
const patientRoutes=require("./Route/patientrouter")

const authRoutes= require("./Route/router")

const app = express();
app.use(cors());
app.use(express.json());

// Example route
app.get("/", (req, res) => res.send("Hospital Management System API running"));

// ✅ Mount routes
app.use("/api/users", userRoutes);      
app.use("/api/patients", patientRoutes)

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
