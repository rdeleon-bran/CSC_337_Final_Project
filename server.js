
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = 8080;

const client = new MongoClient("mongodb://localhost:27017");
const database = client.db("gameReviewDB");

app.use(express.json());

// Open the home page
app.get("/", function(req, res) {
    res.sendFile(__dirname + "/home.html");
});

// Files that can be accessed by the browser
const publicFiles = [
    "home.html",
    "register.html",
    "login.html",
    "games.html",
    "gameDetails.html",
    "profile.html",
    "style.css",
    "script.js",
    "minecraft.jpg",
    "limbus.jpg",
    "stardewvalley.jpg"
];

for (let i = 0; i < publicFiles.length; i++) {

    const file = publicFiles[i];

    app.get("/" + file, function(req, res) {
        res.sendFile(__dirname + "/" + file);
    });
}


// Member 1: User API goes here


// Member 2: Game API goes here


// Member 3: Review API goes here


// Connect to MongoDB and start the server
async function startServer() {

    try {
        await client.connect();

        app.listen(port, function() {
            console.log("Server running at http://localhost:" + port);
        });

    } catch (error) {
        console.log(error);
    }
}

startServer();


// Get all games
app.get("/api/games", async function(req, res) {

    try {

        const collection = database.collection("games");

        const games = await collection.find({}).toArray();

        res.json({
            success: true,
            data: games
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to get games."
        });
    }
});


// Get a game by its ID
app.get("/api/games/:id", async function(req, res) {

    try {

        const gameId = req.params.id;

        if (!ObjectId.isValid(gameId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid game ID."
            });
        }

        const collection = database.collection("games");

        const game = await collection.findOne({
            _id: new ObjectId(gameId)
        });

        if (!game) {
            return res.status(404).json({
                success: false,
                message: "Game not found."
            });
        }

        res.json({
            success: true,
            data: game
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to get game details."
        });
    }
});


// Get all reviews for a specific game
app.get("/api/reviews/game/:gameId", async function(req, res) {

    try {

        const gameId = req.params.gameId;

        if (!ObjectId.isValid(gameId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid game ID."
            });
        }

        const reviewsCollection = database.collection("reviews");
        const usersCollection = database.collection("users");

        const reviews = await reviewsCollection.find({
            gameId: new ObjectId(gameId)
        }).toArray();

        const reviewList = [];

        for (let i = 0; i < reviews.length; i++) {

            const review = reviews[i];

            let username = "Anonymous";

            if (!review.isAnonymous) {

                const user = await usersCollection.findOne({
                    _id: review.userId
                });

                if (user) {
                    username = user.username;
                } else {
                    username = "Unknown User";
                }
            }

            reviewList.push({
                username: username,
                rating: review.rating,
                content: review.content
            });
        }

        res.json({
            success: true,
            data: reviewList
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Unable to get reviews."
        });
    }
});
