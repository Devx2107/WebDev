const path = require("path");
const express = require("express");
const app = express();
const PORT = 3333;
const Users = require("./schemas/User.schema");
const bcrypt = require('bcrypt')
app.set("view engine", "hbs");
app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname,'')));
app.use(
  require("express-session")({
    secret: "keyboard cat",
    resave: true,
    saveUninitialized: true,
  }),
);

app.get("/login", (req, res) => {
  res.render("login");
});
app.get("/signup", (req, res) => {
  res.render("signup");
});
const passport = require("passport");
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser(function (user, done) {
  done(null, user._id);
});

passport.deserializeUser(function (id, done) {
  Users.findOne({ _id: id }, function (err, user) {
    done(err, user);
  });
});

const LocalStrategy = require("passport-local");
const { default: mongoose } = require("mongoose");
passport.use(
  new LocalStrategy(async function (username, password, done) {
    try {
      const existingUser = await Users.findOne({ username });
      console.log("Existing User: ",existingUser);
      if (!existingUser) {
        return done(null, false);
      }
      const isValidUser = bcrypt.compareSync(password, existingUser.password);
      if (!isValidUser) {
        return done(null, false);
      }
      
      return done(null, existingUser);
    } catch (error) {
      return done(error);
    }
    // User.findOne({ username: username }, function (err, user) {
    //   if (err) {
    //     return done(err);
    //   }
    //   if (!user) {
    //     return done(null, false);
    //   }
    //   if (!user.verifyPassword(password)) {
    //     return done(null, false);
    //   }
    //   return done(null, user);
    // });
  }),
);

app.post(
  "/login",
  passport.authenticate("local", { failureRedirect: "/login" }),
  function (req, res) {
    res.redirect("/profile");
  },
);

app.get("/profile", (req, res) => {
  res.render("profile");
});

app.post("/signup", async (req, res) => {
  const { username, password } = req.body;
  console.log(username, password);
  if (!username || !password) {
    return res.render("signup", {
      message: "Please enter username and password both to login",
    });
  }

  // 1. Database mei check karo kahi already same username toh nhi hai?
  const existingUser = await Users.findOne({ username });
  if (existingUser) {
    return res.render("signup", {
      message: "username already exists",
    });
  }
  // 2. If user unique username se kar raha hai then its okay: Save user details in DB
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);

  const newUser = await Users.create({
    username,
    password: hash,
  });

  // 3. Send him to profile page
  res.redirect("/login");
});

mongoose
  .connect("mongodb://localhost:27017/newusers")
  .then(() => {
    app.listen(PORT, () => {
      console.log(`http://localhost:` + PORT);
    });
  })
  .catch((err) => {
    console.log(err);
  });