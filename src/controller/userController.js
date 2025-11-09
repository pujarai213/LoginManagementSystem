import expressAsynchHandler from "express-async-handler";
import { User } from "../schema/model.js";
import { sendEmail } from "../utils/sendmail.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { secretKey } from "../validation/constant.js";
/* 

import jwt from "jsonwebtoken";
import { secretKey } from "../../constant.js"; */
//alt shift o => unused import hatxa

export const createUserController = expressAsynchHandler(
  async (req, res, next) => {
    let data = req.body;
    let hashedPassword = await bcrypt.hash(data.password, 10);
    // data.password = hashedPassword;

    data = {
      ...data,
      isVerifiedEmail: false,
      password: hashedPassword,
    };
    let result = await User.create(data);

    //generate token

    let info = {
      _id: result._id,
    };

    let expiryInfo = { expiresIn: "365d" }; //it must be in same format

    let token = jwt.sign(info, secretKey, expiryInfo);

    //send email with link

    await sendEmail({
      from: "'Website'<rpuja7700@gmail.com>",
      to: [req.body.email],
      subject: "Registration",
      html: `<h1>You have successfully registered in our system</h1>
      <a href ="http://localhost:3000/verify-email?token=${token}">
      http://localhost:3000/verify-email?token=${token}
      </a>`,
    });

    res.status(201).json({
      success: true,
      message: "user created successfully",
      result: result,
    });
  }
);

export const verifyEmail = expressAsynchHandler(async (req, res, next) => {
  let tokenString = req.headers.authorization;
  let tokenArray = tokenString.split(" ");
  let token = tokenArray[1];

  //verify token
  let value = await jwt.verify(token, secretKey);
  let userId = value._id;

  let result = await User.findByIdAndUpdate(
    userId,
    {
      isVerifiedEmail: true,
    },
    {
      new: true,
    }
  );
  res.status(201).json({
    success: true,
    message: "User verified successfully",
  });
});

export const loginUserController = expressAsynchHandler(
  async (req, res, next) => {
    let user = await User.findOne({ email: req.body.email });

    if (user) {
      let isValidPassword = await bcrypt.compare(
        req.body.password,
        user.password
      );

      if (isValidPassword) {
        //TOKEN
        let info = {
          _id: user._id,
        };
        let expiryInfo = { expiresIn: "365d" };

        let token = jwt.sign(info, secretKey, expiryInfo);

        res.status(200).json({
          success: true,
          message: "Login Successfully",
          data: user,
          token: token
        });
      } else {
        res.status(401).json({
          success: false,
          message: "Invalid credential",
        });
      }
    } else {
      res.status(401).json({
        //login ko case ma status always 401
        success: false,
        message: "Invalid credention",
      });
    }
  }
);

export const myProfileController = expressAsynchHandler(
  async (req, res, next) => {
    let _id = req._id;

    let result = await User.findById(_id);

    res.status(200).json({
      success: true,
      message: "Profile read successfully",
      result: result,
    });
  }
);

export const updateProfileController = expressAsynchHandler(
  async (req, res, next) => {
    let _id = req._id;
    let data = req.body;

    delete data.email;
    delete data.password;

    // console.log(data)

    let result = await User.findByIdAndUpdate(_id, data, {
      new: true,
    });
    res.status(201).json({
      success: true,
      message: "User updated successfully",
      result: result,
    });
  }
);

export const updatePassword = expressAsynchHandler(async (req, res, next) => {
  let _id = req._id;
  let oldPassword = req.body.oldPassword;
  let newPassword = req.body.newPassword;

  let data = await User.findById(_id);
  let hashPassword = data.password;

  let isValidPassword = await bcrypt.compare(oldPassword, hashPassword);

  if (isValidPassword) {
    let newHashPassword = await bcrypt.hash(newPassword, 10);
    let result = await User.findByIdAndUpdate(
      _id,
      {
        password: newHashPassword,
      },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: "Password updated successfully",
      result: result,
    });
  } else {
    let error = new Error("Credential does not match.");
    throw error;
  }
});

export const readAllUserController = expressAsynchHandler(
  async (req, res, next) => {
    let result = await User.find({});

    res.status(200).json({
      success: true,
      message: "User read successfully",
      result: result,
    });
  }
);

export const readSpecificUserController = expressAsynchHandler(
  async (req, res, next) => {
    let result = await User.findById(req.params.id);
    res.status(200).json({
      success: true,
      message: "User read successfully",
      result: result,
    });
  }
);

export const updateSpecificUserController = expressAsynchHandler(
  async (req, res, next) => {
    let id = req.params.id;
    let data = req.body;
    delete data.email;
    delete data.password;

    let result = await User.findByIdAndUpdate(id, data, { new: true });
    res.status(201).json({
      success: true,
      message: "User read successfully",
      result: result,
    });
  }
);

export const deleteUserController = expressAsynchHandler(
  async (req, res, next) => {
    let result = await User.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      result: result,
    });
  }
);

export const forgotPasswordController = expressAsynchHandler(
  async (req, res, next) => {
    let email = req.body.email;

    let result = await User.findOne({ email: email });
    //result = null or {.....}

    if (result) {
      let info = {
        _id: result._id,
      };

      let expiryInfo = { expiresIn: "5d" }; //it must be in same format

      let token = jwt.sign(info, secretKey, expiryInfo);

      await sendEmail({
        from: "'Website'<rpuja7700@gmail.com>",
        to: email,
        subject: "Reset Password",
        html: `<h1>Please click given link to reset your password</h1>
      <a href ="http://localhost:3000/reset-password?token=${token}">
      http://localhost:3000/reset-password?token=${token}
      </a>`,
      });

      res.status(200).json({
        success: true,
        message: "Link has been sent to your email to reset your password.",
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Email does not exist",
      });
    }
  }
);

export const resetPasswordController = expressAsynchHandler(
  async (req, res, next) => {
    let _id = req._id;

    let hashPassword = await bcrypt.hash(req.body.password, 10);

    let result = await User.findByIdAndUpdate(
      _id,
      {
        password: hashPassword,
      },
      {
        new: true,
      }
    );

    res.status(201).json({
      success: true,
      message: "Password reset successfully.",
    });
  }
);


