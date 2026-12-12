const { default: mongoose, Schema } = require("mongoose");

const UserSchema = new Schema({
  username: {
    type: "String",
    required: true,
  },
  password: {
    type: "String",
    required: true,
  },
});

module.exports = mongoose.model("Users", UserSchema);