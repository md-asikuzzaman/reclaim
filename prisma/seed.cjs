const bcrypt = require("bcryptjs");
const { PrismaClient, ItemCategory, ItemType, ResponseType } = require("@prisma/client");

const prisma = new PrismaClient();

function requiredPassword(name) {
  const value = process.env[name];
  if (!value || value.length < 8) {
    throw new Error(`${name} must be set to a password with at least 8 characters.`);
  }
  return value;
}

async function findOrCreateUser({ email, name, role, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  return prisma.user.create({
    data: {
      email,
      name,
      role,
      passwordHash: await bcrypt.hash(password, 12),
    },
  });
}

async function findOrCreateItem(data) {
  const existing = await prisma.item.findFirst({
    where: { postedById: data.postedById, title: data.title },
  });
  if (existing) return existing;
  return prisma.item.create({ data });
}

async function main() {
  const adminPassword = requiredPassword("SEED_ADMIN_PASSWORD");
  const userPassword = requiredPassword("SEED_USER_PASSWORD");

  const admin = await findOrCreateUser({
    email: "demo.admin@reclaim.local",
    name: "Campus Administrator",
    role: "ADMIN",
    password: adminPassword,
  });
  const student = await findOrCreateUser({
    email: "demo.student@reclaim.local",
    name: "Taylor Student",
    role: "USER",
    password: userPassword,
  });

  const lostBackpack = await findOrCreateItem({
    title: "Navy backpack near the science building",
    description:
      "A navy backpack with a small green keychain. It may have been left by the main entrance.",
    type: ItemType.LOST,
    category: ItemCategory.BAGS,
    location: "Science building, main entrance",
    occurredAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    imageUrls: [],
    postedById: student.id,
  });

  const foundNotebook = await findOrCreateItem({
    title: "Green notebook found in the library",
    description:
      "A green spiral notebook was found on a table on the second floor. The front cover has a small white label.",
    type: ItemType.FOUND,
    category: ItemCategory.BOOKS,
    location: "Main library, second floor",
    occurredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    imageUrls: [],
    postedById: admin.id,
  });

  const previousResponse = await prisma.itemResponse.findUnique({
    where: {
      itemId_responderId: {
        itemId: foundNotebook.id,
        responderId: student.id,
      },
    },
  });
  if (!previousResponse) {
    await prisma.itemResponse.create({
      data: {
        message:
          "I think this may be mine. I left a green notebook on the second floor this afternoon.",
        proofDetails: "There is a white label with my initials inside the back cover.",
        responseType: ResponseType.CLAIM,
        itemId: foundNotebook.id,
        responderId: student.id,
      },
    });
  }

  console.log("Demo data is ready.");
  console.log("Accounts: demo.admin@reclaim.local and demo.student@reclaim.local");
  console.log("Use the passwords supplied through SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD.");
  console.log(`Created or reused demo posts: ${lostBackpack.id}, ${foundNotebook.id}`);
}

main()
  .catch((error) => {
    console.error("Could not seed demo data:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
