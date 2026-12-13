const jwt = require("jsonwebtoken");

const models = require("../models");

exports.authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "No token provided.",
    });
  }

  const token = authHeader.split("Bearer ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Invalid token format.",
    });
  }

  try {
    const {userId} = jwt.verify(token, "SECRET_KEY");
    const user = await models.User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    req.userId = userId;

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
