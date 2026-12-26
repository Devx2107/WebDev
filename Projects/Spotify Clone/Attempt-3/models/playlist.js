const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  name: String
});

module.exports = mongoose.model('Playlist', playlistSchema);
