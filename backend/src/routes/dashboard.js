import express from "express";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../utils/auth.js";

const router = express.Router();
/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard overview and stats
 */

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get dashboard summary (today sales, profit, product count, low stock)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 todaySales:
 *                   type: number
 *                 todayProfit:
 *                   type: number
 *                 productsCount:
 *                   type: integer
 *                 lowStockCount:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/summary", verifyToken, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [sales, products, lowStock] = await Promise.all([
      prisma.sale.aggregate({
        where: {
          createdAt: { gte: today },
          status: "COMPLETED",
        },
        _sum: {
          totalSelling: true,
          profit: true,
        },
      }),
      prisma.product.count({
        where: { isDeleted: false },
      }),
      prisma.product.count({
        where: {
          isDeleted: false,
          quantity: { lte: prisma.product.fields.minStock },
        },
      }),
    ]);

    res.json({
      todaySales: sales._sum.totalSelling || 0,
      todayProfit: sales._sum.profit || 0,
      productsCount: products,
      lowStockCount: lowStock,
      
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /dashboard/low-stock:
 *   get:
 *     summary: Get products with low stock
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of products low in stock
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   sku:
 *                     type: string
 *                   quantity:
 *                     type: integer
 *                   minStock:
 *                     type: integer
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/low-stock", verifyToken, async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isDeleted: false,
        quantity: { lte: prisma.product.fields.minStock },
      },
      select: {
        id: true,
        name: true,
        sku: true,
        quantity: true,
        minStock: true,
      },
      orderBy: { quantity: "asc" },
    });

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /dashboard/latest-sales:
 *   get:
 *     summary: Get latest sales for dashboard
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of latest sales
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   totalSelling:
 *                     type: number
 *                   profit:
 *                     type: number
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   user:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/latest-sales", verifyToken, async (req, res) => {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    
      select: {
        id: true,
        totalSelling: true,
        profit: true,
        createdAt: true,
        status:true,
        user: { select: { name: true } },
      },
    });

    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
