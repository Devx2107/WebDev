const path = require("path");
const express = require("express");
const app = express();
const PORT = 4444;
const session = require("express-session");

app.use(
  session({
    secret: "mykey",
    resave: false,
    saveUninitialized: true,
  }),
);

app.set("view engine", "hbs");
app.use(express.urlencoded({ extended: true }));

app.get("/app", (req, res) => {
  if (!req.session.name) return res.redirect("/login");
  res.render("app", {
    name: req.session.name,
  });
});

app.get("/login", (req, res) => {
  if (req.session.name) return res.redirect("/app");
  const { name } = req.query;
  
  if(!name) return res.redirect('/');

  req.session.name = name;
  res.redirect("/app");
});

app.get("/", (req, res) => {
  if (req.session.name) return res.redirect("/app");
  res.render("index");
});

app.get('/logout',(req,res)=>{
    req.session.destroy();
    res.redirect('/');
})

app.listen(PORT, () => {
  console.log(`http://localhost:` + PORT);
});