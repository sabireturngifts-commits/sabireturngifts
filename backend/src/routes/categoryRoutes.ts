import { Router } from "express";
import {
  getAllCategories,
  getCategoryBySlug,
  getOccasionGroups,
  queryProducts,
} from "../services/catalogService.js";

export const categoryRoutes = Router();

categoryRoutes.get("/categories", async (_req, res) => {
  const categories = await getAllCategories();
  res.json({ categories });
});

categoryRoutes.get("/occasions", async (_req, res) => {
  const occasions = await getOccasionGroups();
  res.json({ occasions });
});

categoryRoutes.get("/categories/:slug", async (req, res) => {
  const category = await getCategoryBySlug(req.params.slug);
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const products = await queryProducts({ category: category.slug });
  res.json({ category, products });
});
