import express from "express";
import connectDB from "./config.js";

const app = express();

app.use(express.json());

// MongoDB connection
connectDB();

// Server start
app.listen(5000, () => {
  console.log("Server running");
});