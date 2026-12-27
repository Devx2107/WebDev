const bcrypt = require("bcrypt");
const User = require("../models/User");

function publicUser(user) {
  return { _id: user._id, username: user.username };
}

async function signup(req, res) {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({ username, password: hash });
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Username already exists." });
    }
    throw error;
  }
}

function login(req, res) {
  res.json({ user: publicUser(req.user) });
}

function logout(req, res, next) {
  req.logout((error) => {
    if (error) return next(error);
    res.clearCookie("todo.sid").sendStatus(204);
  });
}

module.exports = { signup, login, logout };
