import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Store Management API",
      version: "1.0.0",
      description: "API for managing products, sales, expenses, and reports",
    },
    servers: [
      { url: "http://localhost:4000" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    // This applies security globally to all routes
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.js"], // path to your route files
};

const specs = swaggerJsdoc(options);

export { swaggerUi, specs };
