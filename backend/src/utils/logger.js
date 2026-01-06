// utils/logger.js
import { prisma } from "./prisma.js";

export async function logChange({ tableName, action, recordId, oldData, newData, userId }) {
  await prisma.log.create({
    data: {
      tableName,
      action,
      recordId,
      userId,
      changes: { oldData, newData }, // هنا كله بيتحط جوة changes
    },
  });
}
