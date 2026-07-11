const prisma = require("../utils/prisma");

async function dashboard(req, res) {
  const ownerId = req.user.id;

  const store = await prisma.store.findUnique({
    where: { ownerId },
    include: {
      ratings: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  });

  if (!store) {
    return res.status(404).json({ message: "No store is linked to this account" });
  }

  const average =
    store.ratings.length > 0
      ? store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
      : 0;

  res.json({
    storeName: store.name,
    averageRating: average,
    raters: store.ratings.map((r) => ({
      userId: r.user.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.value,
    })),
  });
}

module.exports = { dashboard };
