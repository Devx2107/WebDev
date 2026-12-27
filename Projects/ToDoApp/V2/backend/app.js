const express = require("express");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const mongoose = require("mongoose");
const passport = require("./passport");
const authRoutes = require("./routes/auth.routes");
const todoRoutes = require("./routes/todo.routes");

function createApp(sessionSecret) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    // Express normally handles HEAD with the matching GET handler.
    if (req.method === "HEAD") return res.sendStatus(405);
    if (req.get("Sec-Fetch-Site") === "cross-site") {
      return res.status(403).json({ error: "Cross-site requests are not allowed." });
    }
    next();
  });
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(
    session({
      name: "todo.sid",
      secret: sessionSecret,
      store: MongoStore.create({
        client: mongoose.connection.getClient(),
        dbName: mongoose.connection.name,
      }),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000,
      },
    }),
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(authRoutes);
  app.use(todoRoutes);
  app.use((req, res) => res.status(404).json({ error: "Route not found." }));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.name === "AuthenticationError") {
      return res.status(401).json({ error: "Invalid username or password." });
    }
    if (error instanceof mongoose.Error.DocumentNotFoundError) {
      return res.status(404).json({ error: "Todo not found." });
    }
    if (error instanceof mongoose.Error.ValidationError || error.status === 400) {
      return res.status(400).json({ error: "Invalid request data." });
    }
    if (error.status === 413) {
      return res.status(413).json({ error: "Request body too large." });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error." });
  });
  return app;
}

module.exports = createApp;
