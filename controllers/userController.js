const {validationResult} = require("express-validator");

const models = require("../models");

exports.read = async (req, res) => {
  const {userId} = req;

  try {
    const userProfile = await models.User.findByPk(userId, {
      attributes: [
        "id",
        "first_name",
        "last_name",
        "street",
        "city",
        "state",
        "country",
        "zip_code",
      ],
    });

    if (!userProfile) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Everything will be okay",
      userProfile,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

exports.update = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const msg = errors
      .array()
      .map((err) => err.msg)
      .join(", ");

    return res.status(422).json({
      success: false,
      message: msg,
    });
  }

  const {userId} = req;

  const {first_name, last_name, street, city, state, country, zip_code} =
    req.body;

  try {
    const userProfile = await models.User.findByPk(userId, {
      attributes: [
        "id",
        "first_name",
        "last_name",
        "street",
        "city",
        "state",
        "country",
        "zip_code",
      ],
    });

    if (!userProfile) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await userProfile.update({
      first_name,
      last_name,
      street,
      city,
      state,
      country,
      zip_code,
    });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      userProfile,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
