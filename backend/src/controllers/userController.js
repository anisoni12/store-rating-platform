const prisma = require("../utils/prisma");

// list stores with overall rating and this user's own submitted rating, searchable by name and address
async function listStores(req, res) {
  const { name, address, sortBy = "name", order = "asc" } = req.query;
  const userId = req.user.id;

  const where = {
    ...(name && { name: { contains: name, mode: "insensitive" } }),
    ...(address && { address: { contains: address, mode: "insensitive" } }),
  };

  const stores = await prisma.store.findMany({
    where,
    include: { ratings: true },
  });

  const result = stores
    .map((s) => {
      const overall =
        s.ratings.length > 0
          ? s.ratings.reduce((sum, r) => sum + r.value, 0) / s.ratings.length
          : 0;
      const own = s.ratings.find((r) => r.userId === userId);
      return {
        id: s.id,
        name: s.name,
        address: s.address,
        overallRating: overall,
        userRating: own ? own.value : null,
      };
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return order === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      }
      if (sortBy === "overallRating") {
        return order === "asc" ? a.overallRating - b.overallRating : b.overallRating - a.overallRating;
      }
      return 0;
    });

  res.json(result);
}

// upsert: create rating if none exists, update if it does. This covers both submit and modify.
async function submitRating(req, res) {
  const { storeId, value } = req.body;
  const userId = req.user.id;

  const rating = await prisma.rating.upsert({
    where: { userId_storeId: { userId, storeId } },
    update: { value },
    create: { userId, storeId, value },
  });

  res.json(rating);
}

module.exports = { listStores, submitRating };
