const bcrypt = require("bcrypt");
const Users = require("../schemas/User.schema");

module.exports.postSignup = async (req, res) => {
  const { email, password } = req.body;
  console.log(email, password);
  if (!email || !password) {
    return res.render("signup", {
      message: "Please enter email and password both to login",
    });
  }

  // 1. Database mei check karo kahi already same email toh nhi hai?
  const existingUser = await Users.findOne({ email });
  if (existingUser) {
    return res.render("signup", {
      message: "Email already exists",
    });
  }
  // 2. If user unique email se kar raha hai then its okay: Save user details in DB
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);

  const newUser = await Users.create({
    email,
    password: hash,
  });

  // 3. Session set kardo so that baar baar login na karna pade
  req.session.email = email;

  // 4. Send him to profile page
  res.redirect("/profile");
};





module.exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render("login", {
      message: "Please enter email and password both to login",
    });
  }

  // 1. Check the user exists and password matches or not?
  const existingUser = await Users.findOne({ email });
  if (!existingUser) {
    return res.render("login", {
      message: "Invalid Email",
    });
  }

  const isValidUser = bcrypt.compareSync(password, existingUser.password);
  if (!isValidUser) {
    return res.render("login", {
      message: "Invalid Password",
    });
  }
  // 2. If everything is okay send user to profile page else login
  req.session.email = email;
  res.redirect("/profile");
}

