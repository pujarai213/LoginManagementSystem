import { Router } from "express";
import {
  createUserController,
  deleteUserController,
  forgotPasswordController,
  loginUserController,
  myProfileController,
  readAllUserController,
  readSpecificUserController,
  resetPasswordController,
  updatePassword,
  updateProfileController,
  updateSpecificUserController,
  verifyEmail,
} from "../controller/userController.js";
import isAuthenticated from "../middleware/isAuthenticated.js";
import authorized from "../middleware/authorized.js";

const userRoute = Router();

userRoute.route("/").post(createUserController).get(isAuthenticated, authorized(["admin", "superadmin"]), readAllUserController);

userRoute.route("/verify-email").patch(verifyEmail);

userRoute.route("/login").post(loginUserController);

//token pathayesi jahile ni aagadi isAuthenticated lekhni
userRoute.route("/my-profile").get(isAuthenticated, myProfileController); //url ma kabab case

//first ko (ie isAuthenticated chai middleware ma rakhni and last ko chai controller ma rakhni)
/* userRoute.route("/my-profile").get(
  (req, res, next) => {
    let var1 = "puja rai";
    req.data = var1;
    req.age = 22; 
    next();
  },
  (req, res, next) => {
    console.log(req.data);
    console.log(req.age);
    res.json("hello");
  }
); */

userRoute
  .route("/update-profile")
  .patch(isAuthenticated, updateProfileController);
userRoute.route("/update-password").patch(isAuthenticated, updatePassword);
userRoute.route("/forgot-password").post(forgotPasswordController);
userRoute
  .route("/reset-password")
  .patch(isAuthenticated, resetPasswordController);

userRoute
  .route("/:id")
  .get(
    isAuthenticated,
    authorized(["admin", "superadmin"]),
    readSpecificUserController
  ) //admin, superAdmin
  .patch(
    isAuthenticated,
    authorized(["admin", "superadmin"]),
    updateSpecificUserController
  ) //admin, superAdmin
  .delete(isAuthenticated, authorized(["superadmin"]), deleteUserController); //superAdmin

export default userRoute;

//middleware => they r function which has (req, res, next)
