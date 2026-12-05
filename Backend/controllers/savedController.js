const savedModel = require("../models/savedModel");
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

exports.getSaved = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const products = await savedModel.getSavedProducts(userId);
    res.json(products);
  } catch (err) {
    console.error("GET SAVED ERROR:", err);
    res.status(500).json({ error: "Failed to load saved products" });
  }
};

exports.addSaved = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { productId } = req.body;
  const numericProductId = parseProductId(productId);
  if (!numericProductId) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const product = await productModel.findById(numericProductId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const added = await savedModel.addSavedProduct(userId, numericProductId);
    if (added) {
      res.json({ message: "Product saved" });
    } else {
      res.status(409).json({ error: "Product already saved" });
    }
  } catch (err) {
    console.error("ADD SAVED ERROR:", err);
    res.status(500).json({ error: "Failed to save product" });
  }
};

exports.removeSaved = async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const { productId } = req.params;
  const numericProductId = parseProductId(productId);
  if (!numericProductId) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const product = await productModel.findById(numericProductId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const removed = await savedModel.removeSavedProduct(userId, numericProductId);
    if (removed) {
      res.json({ message: "Product removed from saved" });
    } else {
      res.status(404).json({ error: "Product not found in saved" });
    }
  } catch (err) {
    console.error("REMOVE SAVED ERROR:", err);
    res.status(500).json({ error: "Failed to remove product" });
  }
};
