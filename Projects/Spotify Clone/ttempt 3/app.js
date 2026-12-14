const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const Song = require('./models/song');
const Playlist = require('./models/playlist');

const app = express();
const PORT = 48117;
const mongoURL = 'mongodb://127.0.0.1:27017/spotify_learning';

app.set('view engine', 'hbs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Save uploaded files in the uploads folder.
const upload = multer({ dest: 'uploads/' });

app.get('/', async (req, res) => {
  try {
    const songs = await Song.find({}).lean();
    const playlists = await Playlist.find({}).lean();
    res.render('index', { songs, playlists, hasSongs: songs.length > 0 });
  } catch (error) {
    res.status(500).send('Could not load the library.');
  }
});

app.post('/playlists', async (req, res) => {
  try {
    const name = req.body.name.trim();
    if (!name) return res.status(400).send('Please enter a playlist name.');
    await Playlist.create({ name });
    res.redirect('/');
  } catch (error) {
    res.status(500).send('Could not create the playlist.');
  }
});

app.get('/playlists/:id', async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).lean();
    if (!playlist) return res.status(404).send('Playlist not found.');
    const songs = await Song.find({ playlist: req.params.id }).lean();
    const playlists = await Playlist.find({}).lean(); 
    res.render('index', { songs, playlists, playlist, hasSongs: songs.length > 0 });
  } catch (error) {
    res.status(400).send('Could not open that playlist.');
  }
});

app.post('/songs', upload.single('audio'), async (req, res) => {
  try {
    const { title, artist, playlist } = req.body;
    if (!title || !artist || !req.file) {
      return res.status(400).send('Please provide a title, artist and audio file.');
    }
    await Song.create({
      title: title,
      artist: artist,
      url: '/uploads/' + req.file.filename,
      playlist: playlist || ''
    });
    res.redirect('/');
  } catch (error) {
    res.status(500).send('Could not save the song.');
  }
});

mongoose.connect(mongoURL)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log('Open http://localhost:' + PORT);
    });
  })
  .catch((error) => {
    console.log('MongoDB connection failed:', error.message);
  });
