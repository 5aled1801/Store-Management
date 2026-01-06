import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../utils/prisma.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import jwt from "jsonwebtoken";
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: mypassword123
 *     responses:
 *       200:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 name:
 *                   type: string
 *                   example: John Doe
 *                 email:
 *                   type: string
 *                   example: john@example.com
 *                 createdAt:
 *                   type: string
 *                   example: "2025-12-25T15:00:00.000Z"
 *       400:
 *         description: Validation error or email already registered
 *       500:
 *         description: Internal server error
 */
router.post("/register", async (req, res) => {
  const email = req.body?.email || req.query?.email;
  const password = req.body?.password || req.query?.password;
  const role = req.body?.role || req.query?.role;
  const name = req.body?.name || req.query?.name;


  if (!name || !email || !password||!role) {
    return res.status(400).json({ error: "Name, email,role, and password are required" });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

const hashedPassword = await bcrypt.hash(password, 10);

   const user = await prisma.user.create({
  data: {
    name,
    email,
    password: hashedPassword,
    role, // <-- provide a value
  },
});


    res.json({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, role: user.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: mypassword123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 name:
 *                   type: string
 *                   example: John Doe
 *                 email:
 *                   type: string
 *                   example: john@example.com
 *       400:
 *         description: Invalid email or password
 *       500:
 *         description: Internal server error
 */
router.post("/login", async (req, res) => {
const email = req.body?.email || req.query?.email;
const password = req.body?.password || req.query?.password;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: "Invalid email" });
    const isActive = user.isActive;
    if (!isActive) return res.json({ error: "User account is deactivated" });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid password" });

    // ✅ Create a token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secretkey", // use strong secret in production
      { expiresIn: "1h" } // token valid for 1 hour
    );

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token, // <-- send token to client
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// rest password route
router.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body ? req.body : req.query

  if (!email || !newPassword) {
    return res.status(400).json({ error: "Email and new password are required" });
  }

  try {
     const userfind = await prisma.user.findUnique({ where: { email } });
    if (!userfind){ return res.status(404).json({ error: "User not found" });}
    else {
    const hashed = await bcrypt.hash(newPassword, 10);
    
    const user = await prisma.user.update({
      where: { email },
      data: { password: hashed },
    });

    res.json({ message: `Password reset for ${user.name}` });}
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});
// verify user   token 
router.get("/protected", verifyToken, (req, res) => {
  res.json({ message: `Hello ${req.user.email}` });
});

// logs view route 
router.get("/logs", verifyToken, async (req, res) => {
  const logs = await prisma.log.findMany({ orderBy: { createdAt: "desc" } });
  res.json(logs);
});



export default router;
