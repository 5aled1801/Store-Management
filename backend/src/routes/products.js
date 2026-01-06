import express from "express";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../utils/auth.js";
import { logChange } from "../utils/logger.js";

const router = express.Router();
// ===== Role-based access =====
const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management APIs
 */

/* ======================
   CREATE PRODUCT
====================== */
/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - sku
 *               - costPrice
 *               - sellingPrice
 *             properties:
 *               name:
 *                 type: string
 *               sku:
 *                 type: string
 *               costPrice:
 *                 type: number
 *               sellingPrice:
 *                 type: number
 *               quantity:
 *                 type: integer
 *                 example: 0
 *               minStock:
 *                 type: integer
 *                 example: 5
 *               description:
 *                 type: string
 *               location:
 *                 type: string
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/* ======================
   CREATE PRODUCT
====================== */
router.post("/", verifyToken, allowRoles("ADMIN", "SUPERUSER"), async (req, res) => {
  try {
    const { name, sku, costPrice, sellingPrice, quantity = 0, minStock = 5, description, location } = req.body;

    if (!name || !sku || costPrice == null || sellingPrice == null) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (sellingPrice < costPrice) {
      return res.status(400).json({ message: "Selling price cannot be lower than cost price" });
    }

    const exists = await prisma.product.findUnique({ where: { sku } });
    if (exists) {
      return res.status(400).json({ message: "SKU already exists" });
    }

    const product = await prisma.product.create({
      data: { name, sku, costPrice: Number(costPrice), sellingPrice: Number(sellingPrice), quantity: Number(quantity), minStock: Number(minStock), description, location }
    });

    await logChange({ tableName: "Product", action: "CREATE", recordId: product.id, changes: product, userId: req.user.id });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products (with pagination and search)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           description: Search by name or SKU
 *     responses:
 *       200:
 *         description: List of products
 *       401:
 *         description: Unauthorized
 */

/* ======================
   GET ALL PRODUCTS (pagination + search)
====================== */
router.get("/", verifyToken, async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const search = req.query.search?.trim();

    const skip = (page - 1) * limit;

    const where = {
      isDeleted: false,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { sku: { contains: search, mode: "insensitive" } }
        ]
      })
    };

    const [data, total] = await prisma.$transaction([
      prisma.product.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.product.count({ where })
    ]);

    res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get product by ID
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 */

/* ======================
   GET SINGLE PRODUCT
====================== */
router.get("/:id", verifyToken, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid ID" });

  const product = await prisma.product.findFirst({ where: { id, isDeleted: false } });
  if (!product) return res.status(404).json({ message: "Product not found" });

  res.json(product);
});
/**
 * @swagger
 * /products/{id}:
 *   put:
 *     summary: Update product by ID
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               sku:
 *                 type: string
 *               costPrice:
 *                 type: number
 *               sellingPrice:
 *                 type: number
 *               quantity:
 *                 type: integer
 *               minStock:
 *                 type: integer
 *               description:
 *                 type: string
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Product not found
 */
/* ======================
   UPDATE PRODUCT
====================== */
router.put("/:id", verifyToken, allowRoles("ADMIN", "SUPERUSER"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid ID" });

    const oldProduct = await prisma.product.findUnique({ where: { id } });
    if (!oldProduct) return res.status(404).json({ message: "Product not found" });

    // Only allow certain fields to be updated
    const { name, sku, costPrice, sellingPrice, quantity, minStock, description, location } = req.body;

    const updated = await prisma.product.update({
      where: { id },
      data: { name, sku, costPrice, sellingPrice, quantity, minStock, description, location }
    });

    await logChange({ tableName: "Product", action: "UPDATE", recordId: id, changes: { before: oldProduct, after: updated }, userId: req.user.id });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// *\====================== */
/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Soft delete product by ID
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Product not found
 */
/* ======================
   DELETE PRODUCT (Soft Delete)
====================== */
router.delete("/:id", verifyToken, allowRoles("ADMIN", "SUPERUSER"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ message: "Invalid ID" });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ message: "Product not found" });

    await prisma.product.update({ where: { id }, data: { isDeleted: true } });

    await logChange({ tableName: "Product", action: "DELETE", recordId: id, changes: { deleted: true }, userId: req.user.id });

    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


export default router;
