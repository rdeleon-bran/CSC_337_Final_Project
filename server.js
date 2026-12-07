const express = require("express");
const session = require("express-session");
const { MongoClient, ObjectId } = require("mongodb");
const path = require("path");
const bcrypt = require("bcrypt");


const app = express();
const port = 8080;
const client = new MongoClient("mongodb://localhost:27017");
const database = client.db("gameReviewDB");
app.use(express.json());

// Shared session configuration. Member 1 should reuse this configuration.
app.use(session({
    secret: process.env.SESSION_SECRET || "local-game-review-development-only",
    resave: false,
    saveUninitialized: false
}));
// Serve only the frontend files inside public.
app.use(express.static(path.join(__dirname, "public")));
app.get("/", function(req, res) {
    res.sendFile(path.join(__dirname, "public", "home.html"));
});

// Prepare initial games without deleting existing records.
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
    if (await gamesCollection.countDocuments() === 0) {
        await gamesCollection.insertMany(games);
        console.log("Games added to database!");
    }
    // Fix old image paths from the previous flat-folder version.
    for (let i = 0; i < games.length; i++) {
        const game = games[i];
        await gamesCollection.updateMany(
            { title: game.title, image: game.image.replace("images/", "") },
            { $set: { image: game.image } }
        );
    }
}

// ===== Member 1: Add user routes here =====
// After successful login: req.session.userId = user._id.toString();

// ===== Member 2: Game System =====
// Member 1: User API goes here


 // Register a new user
app.post("/api/users", async function(req, res) {

    try {

        const users = database.collection("users");

        // Get information from the form
        const username = req.body.username;
        const email = req.body.email;
        const password = req.body.password;

        // Check if the user already exists
        const user = await users.findOne({
            username: username
        });

        const emailExists = await users.findOne({
            email: email
        });

        if (user || emailExists) {
            res.json({
                success: false,
                message: "Username or email already exists."
            });
            return;
        }

        // Encrypt the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Add the new user
        const result = await users.insertOne({
            username: username,
            email: email,
            password: hashedPassword
        });

        res.json({
            success: true,
            message: "Registration successful!",
            userId: result.insertedId
        });

    } catch (error) {
        console.log(error);

        res.json({
            success: false,
            message: "Unable to register user."
        });
    }
});


 // Login an existing user
app.post("/api/login", async function(req, res) {

    try {

        const users = database.collection("users");

        const username = req.body.username;
        const password = req.body.password;

        // Find the user
        const user = await users.findOne({
            username: username
        });

        if (!user) {
            res.json({
                success: false,
                message: "User not found."
            });
            return;
        }

        // Check the password
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            res.json({
                success: false,
                message: "Incorrect password."
            });
            return;
        }

        // save the user's ID in the session

        req.session.userId = user._id;

        res.json({
            success: true,
            message: "Login successful!",
            userId: user._id
        });

    } catch (error) {

        console.log(error);

        res.json({
            success: false,
            message: "Unable to login."
        });
    }
});

// Logout the current user
app.post("/api/logout", function(req, res) {
    req.session.destroy(function(error) {
        if (error) {
            res.json({
                success: false,
                message: "Unable to logout."
            });
            return;
        }

        res.json({
            success: true,
            message: "Logout successful!"
        });
    });
});

// Get the logged-in user's profile and reviews
app.get("/api/profile", async function(req, res) {

    try {

        // Check if the user is logged in
        if (!req.session.userId) {
            res.json({
                success: false,
                message: "Please login first."
            });
            return;
        }

        const users = database.collection("users");
        const reviews = database.collection("reviews");
        const games = database.collection("games");

        // Find the logged-in user
        console.log("Session ID:", req.sessionID);
        console.log("User ID:", req.session.userId);
        const user = await users.findOne({
            _id: new ObjectId(req.session.userId)
        });

        console.log("Found user:", user);
        
        if (!user) {
            res.json({
                success: false,
                message: "User not found."
            });
            return;
        }

        // Find all reviews written by this user
        const userReviews = await reviews.find({
            userId: req.session.userId
        }).toArray();

        // Get the game title for each review
        const reviewList = [];

        for (let i = 0; i < userReviews.length; i++) {

            const review = userReviews[i];

            const game = await games.findOne({
                _id: review.gameId
            });

            let gameTitle = "Unknown Game";

            if (game) {
                gameTitle = game.title;
            }

            reviewList.push({
                gameTitle: gameTitle,
                rating: review.rating,
                content: review.content,
                isAnonymous: review.isAnonymous,
                createdAt: review.createdAt
            });
        }

        // Send the profile information to the browser
        res.json({
            success: true,
            username: user.username,
            email: user.email,
            reviews: reviewList
        });

    } catch (error) {

        console.log(error);

        res.json({
            success: false,
            message: "Unable to load profile."
        });
    }
});

// Member 2: Game API goes here


// Member 3: Review API goes here


// Get all games
app.get("/api/games", async function(req, res) {
    try {
        const games = await database.collection("games").find({}).toArray();
        res.json({ success: true, data: games });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to get games." });
    }
});

app.get("/api/games/:id", async function(req, res) {
    try {
        const gameId = req.params.id;
        if (!ObjectId.isValid(gameId)) {
            return res.status(400).json({ success: false, message: "Invalid game ID." });
        }
        const game = await database.collection("games").findOne({ _id: new ObjectId(gameId) });
        if (!game) return res.status(404).json({ success: false, message: "Game not found." });
        res.json({ success: true, data: game });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to get game details." });
    }
});

// Public reviews: never send the identity of anonymous reviewers.
app.get("/api/reviews/game/:gameId", async function(req, res) {
    try {
        const gameId = req.params.gameId;
        if (!ObjectId.isValid(gameId)) {
            return res.status(400).json({ success: false, message: "Invalid game ID." });
        }
        const reviews = await database.collection("reviews").find({ gameId: new ObjectId(gameId) }).toArray();
        const reviewList = [];
        for (let i = 0; i < reviews.length; i++) {
            const review = reviews[i];
            let username = "Anonymous";
            if (!review.isAnonymous) {
                const user = await database.collection("users").findOne({ _id: review.userId });
                username = user ? user.username : "Unknown User";
            }
            reviewList.push({ username: username, rating: review.rating, content: review.content });
        }
        res.json({ success: true, data: reviewList });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to get reviews." });
    }
});

// ===== Member 3: Review System =====
// Check the login session before allowing private review operations.
function requireReviewLogin(req, res, next) {
    if (!req.session || !req.session.userId || !ObjectId.isValid(req.session.userId)) {
        return res.status(401).json({ success: false, message: "Please log in first." });
    }
    next();
}

// Validate the review fields sent by the browser.
function validReview(body) {
    return body && Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5 &&
        typeof body.content === "string" && body.content.trim() !== "" &&
        typeof body.isAnonymous === "boolean";
}

app.post("/api/reviews", requireReviewLogin, async function(req, res) {
    try {
        if (!validReview(req.body) || !ObjectId.isValid(req.body.gameId)) {
            return res.status(400).json({ success: false, message: "Invalid game ID, rating or review content." });
        }
        const gameId = new ObjectId(req.body.gameId);
        const game = await database.collection("games").findOne({ _id: gameId });
        if (!game) return res.status(404).json({ success: false, message: "Game not found." });
        await database.collection("reviews").insertOne({
            userId: new ObjectId(req.session.userId),
            gameId: gameId,
            rating: req.body.rating,
            content: req.body.content.trim(),
            isAnonymous: req.body.isAnonymous,
            createdAt: new Date()
        });
        res.status(201).json({ success: true, message: "Review submitted successfully." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Unable to submit review." });
    }
});

app.get("/api/reviews/my", requireReviewLogin, async function(req, res) {
    try {
        const reviews = await database.collection("reviews").find({ userId: new ObjectId(req.session.userId) }).toArray();
        for (let i = 0; i < reviews.length; i++) {
            const game = await database.collection("games").findOne({ _id: reviews[i].gameId });
            reviews[i].gameTitle = game ? game.title : "Unknown Game";
        }
        res.json({ success: true, data: reviews });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to get your reviews." });
    }
});

app.put("/api/reviews/:id", requireReviewLogin, async function(req, res) {
    try {
        if (!ObjectId.isValid(req.params.id) || !validReview(req.body)) {
            return res.status(400).json({ success: false, message: "Invalid review ID, rating or review content." });
        }
        const result = await database.collection("reviews").updateOne(
            { _id: new ObjectId(req.params.id), userId: new ObjectId(req.session.userId) },
            { $set: { rating: req.body.rating, content: req.body.content.trim(), isAnonymous: req.body.isAnonymous } }
        );
        if (result.matchedCount === 0) return res.status(404).json({ success: false, message: "Review not found or permission denied." });
        res.json({ success: true, message: "Review updated successfully." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update review." });
    }
});

app.delete("/api/reviews/:id", requireReviewLogin, async function(req, res) {
    try {
        if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid review ID." });
        const result = await database.collection("reviews").deleteOne({
            _id: new ObjectId(req.params.id), userId: new ObjectId(req.session.userId)
        });
        if (result.deletedCount === 0) return res.status(404).json({ success: false, message: "Review not found or permission denied." });
        res.json({ success: true, message: "Review deleted successfully." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to delete review." });
    }
});

async function startServer() {
    try {
        await client.connect();
        await addGames();
        app.listen(port, function() {
            console.log("Server running at http://localhost:" + port);
        });
    } catch (error) {
        console.error(error);
        process.exitCode = 1;
        await client.close();
    }
}
startServer();

