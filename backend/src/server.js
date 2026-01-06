import express from "express";
import { swaggerUi, specs } from "./swagger.js";
import cors from "cors";
// import authRoutes from "./routes/auth.js";
const app = express();
// allowed for cross-origin requests 
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(cors());


//app.use(express.json());

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
// Swagger docs route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// Import your routes
import authRoutes from "./routes/auth.js";
import productsRoutes from "./routes/products.js";
import salesRoutes from "./routes/sales.js";
import expensesRoutes from "./routes/expenses.js";
import reportsRoutes from "./routes/reports.js";
import invoicesRoutes from "./routes/invoice.js";
import usersRoutes from "./routes/users.js";
import dashboardRoutes from "./routes/dashboard.js";


// Use routes
app.use("/auth", authRoutes);
app.use("/products", productsRoutes);
app.use("/sales", salesRoutes);
app.use("/expenses", expensesRoutes);
app.use("/reports", reportsRoutes);
app.use("/invoice", invoicesRoutes);
app.use("/users", usersRoutes);
app.use("/dashboard", dashboardRoutes);
// app.use("/auth", authRoutes);
// server.js
app.use(express.static("public"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));


app.listen(4000, () => console.log("Server running on http://localhost:4000"));
