function requireLogin(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Please log in first." });
  }
  next();
}

function validateCredentials(req, res, next) {
  const { username, password } = req.body || {};
  if (
    typeof username !== "string" ||
    !username.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return res.status(400).json({ error: "Username and password are required." });
  }
  // bcrypt only uses the first 72 bytes of a password.
  if (Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: "Password must be at most 72 bytes." });
  }
  req.body.username = username.trim();
  next();
}

module.exports = { requireLogin, validateCredentials };
