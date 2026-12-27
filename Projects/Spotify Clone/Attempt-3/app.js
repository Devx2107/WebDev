const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const Song = require('./models/song');
const Playlist = require('./models/playlist');
const passport = require('passport');
const session = require('express-session');
const User = require('./models/User.model');
const crypto = require('crypto');

const app = express();
const PORT = 48117;
const mongoURL = 'mongodb://127.0.0.1:27017/spotify_learning';
const passwordKeyLength = 64;

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, passwordKeyLength).toString('hex');
}

app.set('view engine', 'hbs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
require('dotenv').config();


app.set('trust proxy', 1) // trust first proxy
app.use(session({
  secret: process.env.SESSION_SECRET_KEY,
  resave: false,
  saveUninitialized: true,
  cookie: { secure: app.get('env') === 'production' }
}));
app.use(passport.initialize()); // for handle incming req afaik 
app.use(passport.session()); // for persistent login sessions

//google auth start using passport
var GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.serializeUser(function (user, done) {
  done(null, user._id);
});

passport.deserializeUser(async function (id, done) {
  try {
    const user = await User.findById(id);
    return done(null, user);
  } catch (error) {
    return done(error);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:48117/auth/google/callback",
    },
    async function (accessToken, refreshToken, profile, cb) {
    try {
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        user = await User.create({
          username: profile.displayName || "Google-Signed-Up",
          googleAccessToken: accessToken,
          photoURL: profile.photos?.[0]?.value,
          googleId: profile.id,
        });
      }

      return cb(null, user);
    } catch (error) {
      return cb(error);
    }
  }
  ),
);

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile','email'] })
);

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  function(req, res) {
    // Successful authentication, redirect home.
    res.redirect('/');
  });

app.get('/login', (req, res) => {
  res.render('login');
}); 

app.post('/auth/local/register', async (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username) || password.length < 8 || password.length > 128) {
    return res.status(400).render('login', {
      error: 'Use a 3-30 character username and a password of 8-128 characters.',
      username
    });
  }

  try {
    const localUsername = username.toLowerCase();
    const existingUser = await User.findOne({ localUsername });
    if (existingUser) {
      return res.status(409).render('login', {
        error: 'That username is already taken.',
        username
      });
    }

    const passwordSalt = crypto.randomBytes(16).toString('hex');
    const user = await User.create({
      username,
      localUsername,
      passwordSalt,
      passwordHash: hashPassword(password, passwordSalt)
    });

    req.login(user, (error) => {
      if (error) {
        console.error('Could not start the new user session:', error);
        return res.status(500).send('Could not start your session. Please log in.');
      }
      return res.redirect('/');
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render('login', {
        error: 'That username is already taken.',
        username
      });
    }
    console.error('Could not create local account:', error);
    return res.status(500).send('Could not create your account.');
  }
});

app.post('/auth/local/login', async (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  try {
    if (!password || password.length > 128) {
      return res.status(401).render('login', {
        error: 'Invalid username or password.',
        username
      });
    }

    const user = await User.findOne({ localUsername: username }).select('+passwordHash +passwordSalt');
    if (!user || !user.passwordHash || !user.passwordSalt) {
      return res.status(401).render('login', {
        error: 'Invalid username or password.',
        username
      });
    }

    const storedHash = Buffer.from(user.passwordHash, 'hex');
    const submittedHash = crypto.scryptSync(password, user.passwordSalt, passwordKeyLength);
    if (storedHash.length !== submittedHash.length || !crypto.timingSafeEqual(storedHash, submittedHash)) {
      return res.status(401).render('login', {
        error: 'Invalid username or password.',
        username
      });
    }

    req.login(user, (error) => {
      if (error) {
        console.error('Could not start local user session:', error);
        return res.status(500).send('Could not start your session.');
      }
      return res.redirect('/');
    });
  } catch (error) {
    console.error('Could not log in local user:', error);
    return res.status(500).send('Could not log in.');
  }
});



// Save uploaded files in the uploads folder.
const upload = multer({ dest: 'uploads/' });

app.get('/', async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/login');
  try {
    const songs = await Song.find({}).lean();
    const playlists = await Playlist.find({}).lean();
    res.render('index', { songs, playlists, hasSongs: songs.length > 0 });
  } catch (error) {
    res.status(500).send('Could not load the library.');
  }
});

app.post('/playlists', async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/login');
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
  if (!req.isAuthenticated()) return res.redirect('/login');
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
  if (!req.isAuthenticated()) return res.redirect('/login');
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
