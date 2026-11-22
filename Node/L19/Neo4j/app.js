const express = require("express");
const driver = require("./neo4j");

const app = express();

app.use(express.json());

// Test Neo4j connection
app.get("/test", async (req, res) => {
    const session = driver.session();

    try {
        const result = await session.run(
            "RETURN 'Neo4j Connected!' AS message"
        );

        res.send(result.records[0].get("message"));
    } catch (error) {
        res.status(500).send(error.message);
    } finally {
        await session.close();
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});