const express = require("express");
const {body, param} = require("express-validator");

const cartController = require("../controllers/cartController");
const {authenticate} = require("../middlewares/authMiddleware");

const router = express.Router();

const cartValidator = [
  body("productId")
    .notEmpty()
    .isInt({allow_leading_zeroes: false})
    .withMessage("productId cannot be empty"),
  body("quantity").notEmpty().isInt().withMessage("quantity cannot be empty"),
];

const deleteCartItemValidator = [
  param("cartItemId")
    .isInt()
    .withMessage("cartItemId must be a positive number"),
];

router.use(authenticate);

router.get("/", cartController.load);
router.post("/items", cartValidator, cartController.create);
router.delete(
  "/items/:cartItemId",
  deleteCartItemValidator,
  cartController.delete,
);

module.exports = router;
