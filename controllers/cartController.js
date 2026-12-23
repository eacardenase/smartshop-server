const {validationResult} = require("express-validator");

const models = require("../models");

exports.load = async (req, res) => {
  try {
    const {userId} = req;

    let cart = await models.Cart.findOne({
      where: {user_id: userId, is_active: true},
      attributes: ["id", "user_id", "is_active"],
      include: [
        {
          model: models.CartItem,
          as: "cart_items",
          attributes: ["id", "quantity"],
          include: [
            {
              model: models.Product,
              as: "product",
              attributes: [
                "id",
                "name",
                "description",
                "price",
                "photo_url",
                "user_id",
              ],
            },
          ],
        },
      ],
    });

    if (!cart) {
      cart = await models.Cart.create({
        user_id: userId,
        is_active: true,
      });
    }

    res.status(200).json({
      success: true,
      message: "Success",
      cart,
    });
  } catch (err) {
    console.log(err);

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

  const {productId, quantity} = req.body;
  const {userId} = req;

  try {
    let cart = await models.Cart.findOne({
      where: {
        user_id: userId,
        is_active: true,
      },
    });

    if (!cart) {
      cart = await models.Cart.create({
        user_id: userId,
        is_active: true,
      });
    }

    const [cartItem, created] = await models.CartItem.findOrCreate({
      where: {
        cart_id: cart.id,
        product_id: productId,
      },
      defaults: {quantity},
    });

    if (!created) {
      cartItem.quantity += quantity;

      await cartItem.save();
    }

    const cartItemWithProduct = await models.CartItem.findOne({
      where: {
        id: cartItem.id,
      },
      attributes: ["id", "cart_id", "product_id", "quantity"],
      include: [
        {
          model: models.Product,
          as: "product",
          attributes: [
            "id",
            "name",
            "description",
            "price",
            "photo_url",
            "user_id",
          ],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Item added to the cart",
      cartItem: cartItemWithProduct,
    });
  } catch (err) {
    console.log(err);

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

  const {cartItemId} = req.params;

  try {
    const deletedItem = await models.CartItem.destroy({
      where: {
        id: cartItemId,
      },
    });

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Success",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
