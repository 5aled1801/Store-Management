import { Router } from "express";
import prisma from "./utils/prisma.js";

const router = Router();

// Example: Get all products
router.get("/products", async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

// Example: Add product
router.post("/products", async (req, res) => {
  const { name, sku, price, quantity } = req.body||req.query;
  const product = await prisma.product.create({
    data: { name, sku, price, quantity },
  });
  res.json(product);
});

export default router;
