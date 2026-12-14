# Soundspace learning reference

This project uses Express, Handlebars and MongoDB with Mongoose. Song details and playlists are saved in MongoDB; uploaded audio files are saved in the local `uploads` folder. It is a local learning project, not a public file-upload service.

## Run it

Start your local MongoDB server on `127.0.0.1:27017`. The database used by this app is `spotify_learning`. Then open a terminal in this folder:

```powershell
npm.cmd install
npm.cmd start
```

Open http://localhost:48117. Create a playlist, then add an audio file and select the playlist. Click a playlist in the sidebar to see its songs. Songs without a playlist remain in the main library. A song currently belongs to at most one playlist. Stop the app with Ctrl+C.

MongoDB stores the song title, artist, local audio URL and playlist ID. The audio itself stays in `uploads`. Keep that folder if you want your songs to remain playable. The older `data/songs.json` from the earlier version is not imported automatically; it remains on disk.

## Learn one step at a time

1. **Connect:** In `app.js`, study `mongoose.connect(mongoURL)` and `app.listen`. The server starts after MongoDB connects. This follows the pattern in `Node/L19/MongoDB/app.js`.
2. **Models:** Open `models/song.js` and `models/playlist.js`. Each schema describes the fields in a MongoDB document. Mongoose creates models that let us query the collections.
3. **Home page:** The `GET /` route uses `Song.find({})` and `Playlist.find({})`, then sends them to `res.render`. `.lean()` gives Handlebars plain JavaScript objects.
4. **Create a playlist:** The form sends a name to `POST /playlists`. The route reads `req.body.name`, saves it with `Playlist.create`, and redirects to the homepage.
5. **Upload a song:** The form sends an audio file and text fields to `POST /songs`. `upload.single('audio')` accepts the file. Multer puts the file details in `req.file` and the text fields in `req.body`. The route saves song information and a playlist ID with `Song.create`.
6. **View a playlist:** A playlist link contains its ID. `GET /playlists/:id` reads it from `req.params.id` and finds songs whose `playlist` field matches that ID.
7. **Render and play:** The Handlebars `each` blocks create the rows and links. Browser JavaScript in `public/script.js` lets you search the visible rows and play a selected audio URL.

Ask about each step before moving to the next. This is a basic example: it has no login, deletion, file size or file type verification, and it is not intended to be exposed publicly.
