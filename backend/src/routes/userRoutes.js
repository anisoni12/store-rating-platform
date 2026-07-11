const express = require("express");
const { listStores, submitRating } = require("../controllers/userController");
const { authenticate, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { ratingSchema } = require("../utils/validation");

const router = express.Router();

router.use(authenticate, authorize("USER"));

router.get("/stores", listStores);
router.post("/ratings", validate(ratingSchema), submitRating);

module.exports = router;
