import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Food & Dining", icon: "🍔", color: "#FF6B6B" },
  { name: "Transport", icon: "🚗", color: "#4ECDC4" },
  { name: "Shopping", icon: "🛍️", color: "#45B7D1" },
  { name: "Entertainment", icon: "🎬", color: "#96CEB4" },
  { name: "Utilities", icon: "💡", color: "#FFEAA7" },
  { name: "Health", icon: "🏥", color: "#DDA0DD" },
  { name: "Education", icon: "📚", color: "#98D8C8" },
  { name: "Salary", icon: "💰", color: "#55EFC4" },
  { name: "Investment", icon: "📈", color: "#74B9FF" },
  { name: "EMI", icon: "🏦", color: "#FD79A8" },
  { name: "Groceries", icon: "🛒", color: "#FDCB6E" },
  { name: "Other", icon: "📦", color: "#B2BEC3" },
];

async function main() {
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { name_userId: { name: cat.name, userId: "" } },
      update: {},
      create: { ...cat, isDefault: true },
    });
  }
  console.log("✅ Seeded default categories");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
