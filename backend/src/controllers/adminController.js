const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");

async function dashboard(req, res) {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  res.json({ totalUsers, totalStores, totalRatings });
}

async function createUser(req, res) {
  const { name, email, password, address, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, address, role },
  });

  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
}

// name, email, address, role filters plus sortBy and order
async function listUsers(req, res) {
  const { name, email, address, role, sortBy = "name", order = "asc" } = req.query;

  const where = {
    ...(name && { name: { contains: name, mode: "insensitive" } }),
    ...(email && { email: { contains: email, mode: "insensitive" } }),
    ...(address && { address: { contains: address, mode: "insensitive" } }),
    ...(role && { role }),
  };

  const users = await prisma.user.findMany({
    where,
    orderBy: { [sortBy]: order },
    select: { id: true, name: true, email: true, address: true, role: true },
  });

  res.json(users);
}

async function getUserDetail(req, res) {
  const id = Number(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, address: true, role: true, store: true },
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  let result = user;

  if (user.role === "STORE_OWNER" && user.store) {
    const agg = await prisma.rating.aggregate({
      where: { storeId: user.store.id },
      _avg: { value: true },
    });
    result = { ...user, rating: agg._avg.value || 0 };
  }

  res.json(result);
}

async function createStore(req, res) {
  const { name, email, address, ownerId } = req.body;

  const store = await prisma.store.create({
    data: { name, email, address, ownerId: ownerId || null },
  });

  res.status(201).json(store);
}

// name, email, address filters, includes average rating, sortable
async function listStores(req, res) {
  const { name, email, address, sortBy = "name", order = "asc" } = req.query;

  const where = {
    ...(name && { name: { contains: name, mode: "insensitive" } }),
    ...(email && { email: { contains: email, mode: "insensitive" } }),
    ...(address && { address: { contains: address, mode: "insensitive" } }),
  };

  const stores = await prisma.store.findMany({
    where,
    orderBy: ["name", "email", "address"].includes(sortBy) ? { [sortBy]: order } : undefined,
    include: { ratings: true },
  });

  const withAvg = stores
    .map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      rating:
        s.ratings.length > 0
          ? s.ratings.reduce((sum, r) => sum + r.value, 0) / s.ratings.length
          : 0,
    }))
    .sort((a, b) => {
      if (sortBy !== "rating") return 0;
      return order === "asc" ? a.rating - b.rating : b.rating - a.rating;
    });

  res.json(withAvg);
}

module.exports = {
  dashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
};
