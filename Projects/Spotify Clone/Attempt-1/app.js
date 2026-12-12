const path = require("path");
const express = require("express");
const app = express();
const PORT = 4444;
const multer = require("multer");
const crypto = require("crypto");
const { CLOUDINARY_API, CLOUDINARY_SECRET } = require("./env");
const cloudinary = require("cloudinary").v2;

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads");
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return cb(err);
      const ext = path.extname(file.originalname);
      console.log(ext);
      cb(null, file.fieldname + "-" + raw.toString("hex") + ext);
    });
  },
});

const upload = multer({ storage: storage });
cloudinary.config({
  cloud_name: "y3bwyxfm",
  api_key: CLOUDINARY_API,
  api_secret: CLOUDINARY_SECRET,
});

app.set("view engine", "hbs");
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.render("index");
});

app.post("/addsong", upload.single("song"), async (req, res) => {
  const result = await cloudinary.uploader.upload(
    path.join(__dirname, req.file.path),
    {
      resource_type: "video",
      folder: "audio",
    },
  );
  console.log(result);
  res.send("Done");
});

app.listen(PORT, () => {
  console.log(`http://localhost:` + PORT);
});