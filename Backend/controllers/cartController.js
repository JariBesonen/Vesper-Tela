const cartModel = require("../models/cartModel");
const productModel = require("../models/productModel");

const parseProductId = (value) => {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }

  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;

  const numericId = Number(trimmed);
  return Number.isInteger(numericId) && numericId > 0 ? numericId : null;
};

exports.getCart = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const cartItems = await cartModel.getCartItems(userId);
    res.json(cartItems);
  } catch (err) {
    console.error("GET CART ERROR:", err);
    res.status(500).json({ error: "Failed to load cart" });
  }
};

exports.addCart = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { productId, quantity, size } = req.body;
  const numericProductId = parseProductId(productId);
  if (!numericProductId) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const product = await productModel.findById(numericProductId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const result = await cartModel.addToCart(userId, numericProductId, quantity, size);
    res.json({
      message: "Product added to cart",
      quantity: result.quantity,
      size: result.size,
    });
  } catch (err) {
    console.error("ADD CART ERROR:", err);
    res.status(500).json({ error: "Failed to add product to cart" });
  }
};

exports.removeCart = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { productId } = req.params;
  const { size } = req.query;
  const numericProductId = parseProductId(productId);
  if (!numericProductId) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const product = await productModel.findById(numericProductId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const removed = await cartModel.removeFromCart(userId, numericProductId, size);
    if (removed) {
      res.json({ message: "Product removed from cart" });
    } else {
      res.status(404).json({ error: "Product not found in cart" });
    }
  } catch (err) {
    console.error("REMOVE CART ERROR:", err);
    res.status(500).json({ error: "Failed to remove product from cart" });
  }
};

exports.updateCart = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { productId } = req.params;
  const { quantity, size } = req.body;
  const numericProductId = parseProductId(productId);

  if (!numericProductId) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  const numericQuantity = Number(quantity);
  if (!Number.isInteger(numericQuantity) || numericQuantity < 1) {
    return res.status(400).json({ error: "Quantity must be at least 1" });
  }

  try {
    const product = await productModel.findById(numericProductId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const updated = await cartModel.updateCartQuantity(
      userId,
      numericProductId,
      numericQuantity,
      size,
    );

    if (!updated) {
      return res.status(404).json({ error: "Product not found in cart" });
    }

    return res.json({
      message: "Cart quantity updated",
      quantity: updated.quantity,
      size: updated.size,
    });
  } catch (err) {
    console.error("UPDATE CART ERROR:", err);
    return res.status(500).json({ error: "Failed to update cart quantity" });
  }
};
