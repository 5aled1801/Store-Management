import express from "express";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../utils/auth.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Sales reports
 */

/**
 * @swagger
 * /reports/daily:
 *   get:
 *     summary: Get daily sales report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daily sales report
 *       401:
 *         description: Unauthorized
 */
router.get("/daily", verifyToken, async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sales = await prisma.sale.findMany({
    where: {createdAt: { gte: today },
    status: "COMPLETED"
  },
  include: {
    items: true
  }
  });

  const totalSelling = sales.reduce((acc, s) => acc + s.totalSelling, 0);
  const totalCost = sales.reduce((acc, s) => acc + s.totalCost, 0);
  const profit = sales.reduce((acc, s) => acc + s.profit, 0);

  res.json({
    date: today,
    totalSelling,
    totalCost,
    profit,
    count: sales.length,
    sales,
  });
});

/**
 * @swagger
 * /reports/monthly:
 *   get:
 *     summary: Get monthly sales report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly sales report
 *       401:
 *         description: Unauthorized
 */
router.get("/monthly", verifyToken, async (req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);

  const sales = await prisma.sale.findMany({
    where: {createdAt: { gte: start } ,
    status: "COMPLETED"
  },
  include: {
    items: true
  }
 });

  const totalSelling = sales.reduce((acc, s) => acc + s.totalSelling, 0);
  const totalCost = sales.reduce((acc, s) => acc + s.totalCost, 0);
  const profit = sales.reduce((acc, s) => acc + s.profit, 0);

  res.json({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    totalSelling,
    totalCost,
    profit,
    count: sales.length,
    sales,
  });
});

export default router;
