module.exports.profile = (req, res) => {
  res.render("profile", {
    email: req.session.email,
  });
};