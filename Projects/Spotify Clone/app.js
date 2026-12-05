require('dotenv').config();                 // must be the very first line
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const PORT = 4444;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const songRoutes = require('./routes/songs');
app.use('/song', songRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err.message));

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});