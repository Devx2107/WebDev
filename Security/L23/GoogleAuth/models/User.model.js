const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username:{
        type: String
    },
    photoURL:{
        type: String
    },
    googleAccessToken: String,
    googleId: String
})

module.exports = mongoose.model("User", UserSchema);