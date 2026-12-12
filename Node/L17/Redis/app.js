
require("dotenv").config();

const express = require("express");
const redisClient = require("./redis");

const app = express();

app.use(express.json());

// Test Redis connection
app.get("/redis-test", async (req, res) => {
    try {
        await redisClient.set("username", "Alice");

        const value = await redisClient.get("username");

        res.send(value);

    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Start server after connecting to both databases
async function startServer() {
    try {

        await redisClient.connect();
        console.log("Redis Connected Successfully!");

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });

    } catch (error) {
        console.log("Database Connection Failed:", error.message);
    }
}

startServer();
