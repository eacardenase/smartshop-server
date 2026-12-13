const express = require("express");
const {body} = require("express-validator");

const cartController = require("../controllers/cartController");
const {authenticate} = require("../middlewares/authMiddleware");

const router = express.Router();

const cartValidator = [
  body("productId")
    .notEmpty()
    .isInt({allow_leading_zeroes: false})
    .withMessage("productId cannot be empty"),
  body("quantity")
    .notEmpty()
    .isInt({min: 1})
    .withMessage("quantity cannot be empty"),
];

// router.use(authenticate);

router.get("/", cartValidator, cartController.load);
router.post("/items", cartValidator, cartController.create);

module.exports = router;
