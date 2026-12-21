const express = require("express");
const {body} = require("express-validator");

const userController = require("../controllers/userController");
const {authenticate} = require("../middlewares/authMiddleware");

const router = express.Router();

const userProfileValidator = [
  body("first_name", "first_name cannot be empty").not().isEmpty(),
  body("last_name", "last_name cannot be empty").not().isEmpty(),
  body("street", "street cannot be empty").not().isEmpty(),
  body("city", "city cannot be empty").not().isEmpty(),
  body("state", "state cannot be empty").not().isEmpty(),
  body("country", "country cannot be empty").not().isEmpty(),
  body("zip_code", "zip_code cannot be empty").not().isEmpty(),
  // .matches("^[0-9]{5}(-[0-9]{4})?$"),
];

router.use(authenticate);

router.get("/", userController.read);
router.put("/", userProfileValidator, userController.update);

module.exports = router;
