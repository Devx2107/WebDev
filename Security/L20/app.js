const path = require("path");
const express = require("express");
const app = express();
const PORT = 4444;
const Cookies = require('cookies');

app.set("view engine", "hbs");
app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname,'')));
var keys = ["bdfa bfjhsavfj avj,fbewfhvajhfv rvjwe hvrvr v32314523b42b4kb 4"];

app.get("/", (req, res) => {
  res.send("Hello");
});

// app par we cannot go jab tak we are not logged in.....
app.get("/app", (req, res) => {
  let cookies = new Cookies(req, res, { keys: keys });
  let name = cookies.get("name");
  if (!name) {
    return res.redirect("/login");
  }

  res.send(`Welcome To application ${name}`);
});

app.get("/login", (req, res) => {
  let { name } = req.query;
  if (!name || !name.trim()) {
    return res.send("Please send your name to login");
  }

  let cookies = new Cookies(req, res, { keys: keys });
  cookies.set("name", name);

  res.redirect('/app');
});

app.listen(PORT, () => {
  console.log(`http://localhost:` + PORT);
});