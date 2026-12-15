const path = require("path");
const express = require("express");
const { default: mongoose } = require("mongoose");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const session = require("express-session");
const PORT = 3333;

app.set("view engine", "hbs");

app.use(
  session({
    secret: "dnam bak@#$#Q#$%Q#@bdkmabsr aehsbavf ,jr aebaed,gbsea",
    resave: false,
    saveUninitialized: true,
  }),
);
const Users = require("./schemas/User.schema");
const { isLoggedOut, isLoggedIn } = require("./middlewares/auth.middleware");
const { postSignup, postLogin } = require("./controllers/auth.controller");
const { profile } = require("./controllers/api.controller");
// app.use(express.static(path.join(__dirname,'')));

app.get("/signup", isLoggedOut, (req, res) => {
  res.render("signup");
});

app.get("/login", isLoggedOut, (req, res) => {
  res.render("login");
});

app.post("/signup", isLoggedOut, postSignup);
app.post("/login", isLoggedOut, postLogin);
app.get("/profile", isLoggedIn, profile);

mongoose
  .connect("mongodb://localhost:27017/users")
  .then(() => {
    app.listen(PORT, () => {
      console.log(`http://localhost:` + PORT);
    });
  })
  .catch((err) => {
    console.log(err);
  });

  excode