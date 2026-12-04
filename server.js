
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const port = 8080;

const client = new MongoClient("mongodb://localhost:27017");
const database = client.db("gameReviewDB");

app.use(express.json());

app.use(express.static(__dirname + "/public"));

// Open the home page
app.get("/", function(req, res) {
    res.sendFile(__dirname + "/public/home.html");
});


// Add games to the database
async function addGames() {

    const gamesCollection = database.collection("games");

    const games = [
        {
            title: "Minecraft",
            genre: "Sandbox",
            description: "A sandbox game where players can explore, build, and survive in an open world.",
            image: "images/minecraft.jpg"
        },
        {
            title: "Limbus Company",
            genre: "RPG",
            description: "A turn-based role-playing game where players manage a group of Sinners and explore a dark city.",
            image: "images/limbus.jpg"
        },
        {
            title: "Stardew Valley",
            genre: "Simulation",
            description: "A farming simulation game where players grow crops, raise animals, and meet villagers.",
            image: "images/stardewvalley.jpg"
        }
    ];

    const count = await gamesCollection.countDocuments();

    if (count === 0) {
        await gamesCollection.insertMany(games);
        console.log("Games added to database!");
    }
}


// Member 1: User API goes here


// Member 2: Game API goes here


// Member 3: Review API goes here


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


// Connect to MongoDB and start the server
async function startServer() {

    try {
        await client.connect();

        await addGames();

        app.listen(port, function() {
            console.log("Server running at http://localhost:" + port);
        });

    } catch (error) {
        console.log(error);
    }
}

startServer();
