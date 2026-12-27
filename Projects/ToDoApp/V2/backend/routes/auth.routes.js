const router = require("express").Router();
const passport = require("../passport");
const { validateCredentials, requireLogin } = require("../middleware/auth");
const { signup, login, logout } = require("../controllers/auth.controller");

router.post("/signup", validateCredentials, signup);
router.post(
  "/login",
  validateCredentials,
  passport.authenticate("local", {
    failWithError: true,
  }),
  login,
);
router.post("/logout", requireLogin, logout);

module.exports = router;
