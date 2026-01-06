// // utils/prismaWrapper.js
// import { prisma } from "./prisma.js";
// import { logChange } from "./logger.js";

// export const db = {
//   create: async (model, data) => {
//     const result = await prisma[model].create({ data });
//     await logChange({ tableName: model, action: "CREATE", recordId: result.id, newData: result });
//     return result;
//   },

//   update: async (model, where, data) => {
//     const oldData = await prisma[model].findUnique({ where });
//     const result = await prisma[model].update({ where, data });
//     await logChange({ tableName: model, action: "UPDATE", recordId: oldData.id, oldData, newData: result });
//     return result;
//   },

//   delete: async (model, where) => {
//     const oldData = await prisma[model].findUnique({ where });
//     const result = await prisma[model].delete({ where });
//     await logChange({ tableName: model, action: "DELETE", recordId: oldData.id, oldData });
//     return result;
//   },

//   findMany: (model, args) => prisma[model].findMany(args),
//   findUnique: (model, args) => prisma[model].findUnique(args),
// };
// // utils/prismaWrapper.js
// import { prisma } from "./prisma.js";
// import { logChange } from "./logger.js";

// export const db = {
//   create: async (model, data) => {
//     const result = await prisma[model].create({ data });
//     await logChange({ tableName: model, action: "CREATE", recordId: result.id, newData: result });
//     return result;
//   },

//   update: async (model, where, data) => {
//     const oldData = await prisma[model].findUnique({ where });
//     const result = await prisma[model].update({ where, data });
//     await logChange({ tableName: model, action: "UPDATE", recordId: oldData.id, oldData, newData: result });
//     return result;
//   },

//   delete: async (model, where) => {
//     const oldData = await prisma[model].findUnique({ where });
//     const result = await prisma[model].delete({ where });
//     await logChange({ tableName: model, action: "DELETE", recordId: oldData.id, oldData });
//     return result;
//   },

//   findMany: (model, args) => prisma[model].findMany(args),
//   findUnique: (model, args) => prisma[model].findUnique(args),
// };
