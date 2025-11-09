//make express application and attach port to it
import express, { json } from "express";
import connectToMongodb from "./src/connectToDb/connectToMongodb.js";
import userRoute from "./src/routes/userRoute.js";
import errorMiddleware from "./src/middleware/errorMiddleware.js";

import cors from "cors";

let app = express();

app.listen(8000, () => {
  console.log("Application is listening on port 8000");
  connectToMongodb();
});

app.use(cors());
app.use(json()); //make system capable to take json data

app.use("/users", userRoute);
// app.use("/verify-token", userRoute);

app.use(errorMiddleware);
