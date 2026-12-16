const {validationResult} = require("express-validator");

const models = require("../models");

exports.read = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Everything will be okay",
  });
};
