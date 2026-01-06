import express from "express";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../utils/auth.js";
import { logChange } from "../utils/logger.js";

const router = express.Router();

/* -------------------- RBAC -------------------- */
const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: Sales
 *   description: Sales management
 */

/* =========================================================
   CREATE SALE
   ========================================================= */

/**
 * @swagger
 * /sales:
 *   post:
 *     summary: Create new sale
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               notes:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Sale created successfully
 */
router.post("/", verifyToken, async (req, res) => {
  const { items, notes } = req.body ? req.body : req.query;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Items array is required" });
  }

  const productIds = items.map(i => i.productId);
  if (new Set(productIds).size !== productIds.length) {
    return res.status(400).json({ message: "Duplicate products not allowed" });
  }

  try {
   // إنشاء الـ sale + stock update + invoice جوه transaction
const sale = await prisma.$transaction(async (tx) => {
  const products = await tx.product.findMany({
    where: { id: { in: productIds }, isDeleted: false },
  });

  if (products.length !== items.length) throw new Error("Product not found");

  let totalCost = 0;
  let totalSelling = 0;

  const saleItems = items.map(item => {
    const product = products.find(p => p.id === item.productId);
    if (product.quantity < item.quantity) throw new Error(`Insufficient stock: ${product.name}`);
    totalCost += product.costPrice * item.quantity;
    totalSelling += product.sellingPrice * item.quantity;
    return {
      productId: product.id,
      quantity: item.quantity,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
    };
  });

  const sale = await tx.sale.create({
    data: {
      userId: req.user.id,
      status: "COMPLETED",
      totalCost,
      totalSelling,
      profit: totalSelling - totalCost,
      notes,
      items: { create: saleItems },
    },
    include: { items: true },
  });

  // deduct stock
  for (const item of items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { quantity: { decrement: item.quantity } },
    });
  }

  // invoice
  await tx.invoice.create({
    data: { saleId: sale.id, total: totalSelling },
  });

  return sale;
});

// الآن بعد ما خلصنا transaction، نعمل log
await logChange({
  tableName: "Sale",
  action: "CREATE",
  recordId: sale.id,
  changes: sale,  // استخدم field changes بدل newData/oldData
  userId: req.user.id
});

res.status(201).json(sale);

    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

/* =========================================================
   GET SALES (Pagination)
   ========================================================= */

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Get sales list
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Sales list
 */
router.get("/", verifyToken, async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);

  const [data, total] = await prisma.$transaction([
    prisma.sale.findMany({
      include: {
        items: { include: { product: true } },
        user: true,
        invoice: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.sale.count(),
  ]);

  res.json({
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});
/**
 * @swagger
 * /sales/{id}/cancel:
 *   patch:
 *     summary: Cancel sale and restore stock
 *     tags: [Sales]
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
 *         description: Sale cancelled
 *       400:
 *         description: Invalid operation
 *       404:
 *         description: Sale not found
 */
router.patch("/:id/cancel", verifyToken, async (req, res) => {
  const saleId = Number(req.params.id);

  try {
    const sale = await prisma.$transaction(async (tx) => {

      const sale = await tx.sale.findUnique({
        where: { id: saleId },
        include: { items: true },
      });

      if (!sale) throw new Error("Sale not found");

      if (sale.status !== "COMPLETED") {
        throw new Error("Sale already cancelled");
      }

      // رجّع الستوك
      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            quantity: { increment: item.quantity }
          },
        });
      }

      // update sale status
      return await tx.sale.update({
        where: { id: saleId },
        data: {
          status: "CANCELLED",
        },
      });
    });

    // log بعد transaction
    await logChange({
      tableName: "Sale",
      action: "UPDATE",
      recordId: saleId,
      changes: { status: "CANCELLED" },
      userId: req.user.id,
    });

    res.json({
      message: "Sale cancelled successfully",
      sale,
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


export default router;
