const express = require("express");

const {body, param} = require("express-validator");

const productController = require("../controllers/productController");
const {authenticate} = require("../middlewares/authMiddleware");

const router = express.Router();

const productValidator = [
  body("name", "name cannot be empty").notEmpty(),
  body("description", "description cannot be empty").notEmpty(),
  body("price", "price cannot be empty")
    .notEmpty()
    .isFloat({min: 0.01})
    .withMessage("price must be a positive decimal number"),
  body("photo_url").notEmpty().withMessage("photo_url cannot be empty"),
  body("user_id")
    .notEmpty()
    .isInt({allow_leading_zeroes: false})
    .withMessage("user_id cannot be empty"),
];

const deleteProductValidator = [
  param("productId")
    .notEmpty()
    .withMessage("productId cannot be empty")
    .isInt()
    .withMessage("productId must be a positive number"),
];

const updateProductValidator = [...deleteProductValidator, ...productValidator];

router.get("/", productController.getAll);

router.use(authenticate);

router.post("/", productValidator, productController.create);
router.get("/user/:userId", productController.getMyProducts);
router.post("/upload", productController.upload);
router.put("/:productId", updateProductValidator, productController.update);
router.delete("/:productId", deleteProductValidator, productController.delete);

module.exports = router;
