import { Router } from "express";
import { getProductBySlug, queryProducts } from "../services/catalogService.js";

export const productRoutes = Router();

productRoutes.get("/products", async (req, res) => {
  const {
    category,
    subcategory,
    occasion,
    search,
    featured,
    bestseller,
    minPrice,
    maxPrice,
    sort,
    limit,
  } = req.query;

  const products = await queryProducts({
    category: typeof category === "string" ? category : undefined,
    subcategory: typeof subcategory === "string" ? subcategory : undefined,
    occasion: typeof occasion === "string" ? occasion : undefined,
    search: typeof search === "string" ? search : undefined,
    featured: featured === "true" ? true : featured === "false" ? false : undefined,
    bestseller: bestseller === "true" ? true : bestseller === "false" ? false : undefined,
    minPrice: typeof minPrice === "string" && minPrice !== "" ? Number(minPrice) : undefined,
    maxPrice: typeof maxPrice === "string" && maxPrice !== "" ? Number(maxPrice) : undefined,
    sort:
      sort === "price-asc" || sort === "price-desc" || sort === "rating" || sort === "featured"
        ? sort
        : undefined,
    limit: typeof limit === "string" && limit !== "" ? Number(limit) : undefined,
  });

  res.json({ total: products.length, products });
});

productRoutes.get("/products/:slug", async (req, res) => {
  const product = await getProductBySlug(req.params.slug);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ product });
});
