import express from "express";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../utils/auth.js";
import PDFDocument from "pdfkit";

const router = express.Router();

/**
 * @swagger
 * /sales/{id}/invoice/pdf:
 *   get:
 *     summary: Download PDF invoice for a sale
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
 *         description: PDF invoice file
 */
router.get("/:id/invoice/pdf", verifyToken, async (req, res) => {
  const id = Number(req.params.id);

  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      items: { include: { product: true } },
      user: true,
      invoice: true,
    },
  });

  if (!sale) return res.status(404).json({ message: "Sale not found" });

  const doc = new PDFDocument({ margin: 30 });

  // Pipe BEFORE ending the document
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=invoice_${id}.pdf`);
  doc.pipe(res); // <-- pipe first

  doc.fontSize(20).text(`Invoice #${id}`, { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`Customer: ${sale.user.name}`);
  doc.text(`Date: ${sale.createdAt.toLocaleDateString()}`);
  doc.text(`Notes: ${sale.notes || "-"}`);
  doc.moveDown();

  doc.text("Items:");
  sale.items.forEach(item => {
    doc.text(`${item.product.name} x ${item.quantity} = ${item.sellingPrice * item.quantity}`);
  });

  doc.moveDown();
  doc.text(`Total Selling: ${sale.totalSelling}`);
  doc.text(`Total Cost: ${sale.totalCost}`);
  doc.text(`Profit: ${sale.profit}`);

  doc.end(); // <-- end AFTER piping
});
export default router;
