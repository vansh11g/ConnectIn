import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import postRoutes from "./routes/posts.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config(); // dotenv.config({ path: '../.env'});   ->  if the .env file is outside this folder(root folder)

const app = express();
app.use(cors());
app.use(express.json());
app.use(postRoutes);
app.use(userRoutes);
app.use(express.static("uploads"));

const start = async () => {
  const connectDB = await mongoose.connect(process.env.MONGO_URI);
  console.log("DB connected");

  app.listen(9090, () => {
    console.log("Server running on port 9090");
  });
};

start();
