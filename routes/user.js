const express = require("express");
const {body} = require("express-validator");

const userController = require("../controllers/userController");

const router = express.Router();

const registerValidator = [
  body("username", "username cannot be empty").not().isEmpty(),
  body("password", "password cannot be empty").not().isEmpty(),
];

router.get("/", userController.read);

module.exports = router;
