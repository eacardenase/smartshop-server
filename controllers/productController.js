const path = require("path");

const {validationResult} = require("express-validator");
const multer = require("multer");

const models = require("../models");
const {getFileNameFromUrl, deleteFile} = require("../utils/fileUtils");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`,
    );
  },
});

const uploadImage = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png/;
    const mimeType = fileTypes.test(file.mimetype);
    const extname = fileTypes.test(
      path.extname(file.originalname).toLowerCase(),
    );

    if (mimeType && extname) {
      return cb(null, true);
    }

    return cb(new Error("Only images are allowed"), false);
  },
}).single("image");

exports.getAll = async (req, res) => {
  try {
    const products = await models.Product.findAll({});

    res.json({
      success: true,
      message: "Success",
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

exports.upload = async (req, res) => {
  uploadImage(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const filePath = `/uploads/${req.file.filename}`;
    const downloadUrl = `${baseUrl}${filePath}`;

    res.json({
      success: true,
      message: "File uploaded successfully",
      downloadUrl,
    });
  });
};

exports.getMyProducts = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (req.user.id != userId) {
      return res.status(403).json({
        success: false,
        message: "You shall not pass",
      });
    }

    const products = await models.Product.findAll({
      where: {
        user_id: userId,
      },
    });

    res.json({
      success: true,
      message: "Success",
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

exports.create = async (req, res) => {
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

  const {name, description, price, photo_url, user_id} = req.body;

  try {
    const newProduct = await models.Product.create({
      name: name,
      description: description,
      price: price,
      photo_url: photo_url,
      user_id: user_id,
    });

    res.status(201).json({
      success: true,
      message: "Success",
      product: newProduct,
    });
  } catch (error) {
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

  const {productId} = req.params;
  const {name, description, price, photo_url, user_id} = req.body;

  try {
    const product = await models.Product.findOne({
      where: {
        id: productId,
        user_id,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await product.update({
      name,
      description,
      price,
      photo_url,
    });

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

exports.delete = async (req, res) => {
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

  const productId = req.params.productId;

  try {
    const product = await models.Product.findByPk(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await models.Product.destroy({
      where: {
        id: productId,
      },
    });

    const fileName = getFileNameFromUrl(product.photo_url);

    await deleteFile(fileName);

    return res.status(200).json({
      success: true,
      message: `Product with ID ${productId} deleted successfully.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
