const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username:{
        type: String
    },
    localUsername: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        sparse: true
    },
    passwordHash: {
        type: String,
        select: false
    },
    passwordSalt: {
        type: String,
        select: false
    },
    photoURL:{
        type: String
    },
    googleAccessToken: String,
    googleId: String
})

module.exports = mongoose.model("User", UserSchema);