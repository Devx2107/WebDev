const dotenv = require("dotenv");
const path = require("path");
const express = require("express");
const app = express();
const PORT = 4444;
const passport = require("passport");
const User = require("./models/User.model");
const { default: mongoose } = require("mongoose");
dotenv.config();

app.use(
  require("express-session")({
    secret: process.env.SESSION_SECRET_KEY,
    resave: true,
    saveUninitialized: true,
  }),
);
app.use(passport.initialize());
app.use(passport.session());
let GoogleStrategy = require("passport-google-oauth20").Strategy;

passport.serializeUser(function (user, done) {
  done(null, user._id);
});

passport.deserializeUser(async function (id, done) {
  try {
    const user = await User.findById(id);
    return done(null, user);
  } catch (error) {
    return done(error);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:4444/auth/google/callback",
    },
    async function (accessToken, refreshToken, profile, cb) {
    try {
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        user = await User.create({
          username: profile.displayName || "Google-Signed-Up",
          googleAccessToken: accessToken,
          photoURL: profile.photos?.[0]?.value,
          googleId: profile.id,
        });
      }

      return cb(null, user);
    } catch (error) {
      return cb(error);
    }
  }
  ),
);

app.set("view engine", "hbs");
app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname,'')));

app.get("/login", (req, res) => {
  res.render("login");
});

// app.get("/auth/google", passport.authenticate("google"));
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

app.get("/profile", (req, res) => {
  res.render("profile");
});

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  function (req, res) {
    res.redirect("/profile");
  },
);
// app.use((err, req, res, next) => {
//   console.error("Google OAuth error:", {
//     message: err.message,
//     code: err.code,
//     uri: err.uri,
//   });
//   res.status(500).send("Google sign-in failed; check the server log.");
// });

mongoose.connect("mongodb://localhost:27017/users").then(() => {
  app.listen(PORT, () => {
    console.log(`http://localhost:` + PORT);
  });
});