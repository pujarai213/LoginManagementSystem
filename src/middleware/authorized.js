import expressAsynchHandler from "express-async-handler";
import { User } from "../schema/model.js";

let authorized = (roles) =>{
  return (expressAsynchHandler(async(req, res, next) => {
    let _id = req._id;

    let result = await User.findById(_id);
    let tokenRole = result.role;

    if(roles.includes(tokenRole)){
      next();
    } else{
      res.status(403).json({
        success: false,
        message: "User not authorized"
      })
    }
  }))
}

export default authorized;