import mongoose from "mongoose";

const connectToMongodb = () => {
  //connect backend to mongodb database

  mongoose.connect("mongodb://localhost:27017/loginManagementSystem")
  console.log("Application is connected to database successfully")

};

export default connectToMongodb;
