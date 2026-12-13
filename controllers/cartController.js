const {validationResult} = require("express-validator");

const models = require("../models");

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

    res.status(201).json({
      success: true,
      message: "Item added to the cart",
      cartItem,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
