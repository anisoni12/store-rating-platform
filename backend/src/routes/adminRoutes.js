const express = require("express");
const {
  dashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
} = require("../controllers/adminController");
const { authenticate, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { adminCreateUserSchema, createStoreSchema } = require("../utils/validation");

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", dashboard);

router.post("/users", validate(adminCreateUserSchema), createUser);
router.get("/users", listUsers);
router.get("/users/:id", getUserDetail);

router.post("/stores", validate(createStoreSchema), createStore);
router.get("/stores", listStores);

module.exports = router;
