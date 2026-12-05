const productModel = require("../models/productModel");

const normalizeGender = (value) => {
  if (!value) return null;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "male") return "men";
  if (normalized === "female") return "women";
  if (normalized === "men" || normalized === "women") return normalized;
  return null;
};

exports.getProducts = async (req, res) => {
  const { gender, category } = req.query;

  // Backward compatibility: existing UI sends ?category=men|women.
  const inferredGender = normalizeGender(category);
  const requestedGender = normalizeGender(gender) || inferredGender;
  const requestedCategory = requestedGender && inferredGender ? null : category;

  try {
    const products = requestedGender
      ? await productModel.findByCategory(requestedGender, requestedCategory)
      : await productModel.findAll();

    return res.json(products);
  } catch (err) {
    console.error("PRODUCTS ERROR:", err);
    return res.status(500).json({ error: "Failed to load products" });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await productModel.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    return res.json(product);
  } catch (err) {
    console.error("PRODUCT BY ID ERROR:", err);
    return res.status(500).json({ error: "Failed to load product" });
  }
};
