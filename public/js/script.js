// ==============================
// Member 1: Users
// ==============================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value;
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    username: username,
                    password: password
                })
            });

            const result = await response.json();

            alert(result.message);

        } catch (error) {
            console.log(error);
            alert("Unable to register user.");
        }
    });
}


 // Login an existing user
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {

            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const result = await response.json();

            alert(result.message);

            if (result.success) {
                window.location.href = "profile.html";
            }

        } catch (error) {
            console.log(error);
            alert("Unable to login.");
        }
    });
}

// Logout the current user
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", async function() {

        const response = await fetch("/api/logout", {
            method: "POST"
        });

        const result = await response.json();

        alert(result.message);

        if (result.success) {
            window.location.href = "login.html";
        }

    });
}

// Load the user's profile
const profileUsername = document.getElementById("profileUsername");

if (profileUsername) {

    async function loadProfile() {

        try {

            const response = await fetch("/api/profile");
            const result = await response.json();

            if (!result.success) {
                alert(result.message);
                window.location.href = "login.html";
                return;
            }

            // Display username and email
            document.getElementById("profileUsername").textContent = result.username;
            document.getElementById("profileEmail").textContent = result.email;

            // Display the user's reviews
            const myReviews = document.getElementById("myReviews");

            myReviews.innerHTML = "";

            if (result.reviews.length === 0) {
                myReviews.textContent = "You have not written any reviews yet.";
                return;
            }

            for (let i = 0; i < result.reviews.length; i++) {

                const review = result.reviews[i];

                const reviewDiv = document.createElement("div");

                const gameTitle = document.createElement("h3");
                gameTitle.textContent = review.gameTitle;

                const rating = document.createElement("p");
                rating.textContent = "Rating: " + review.rating + "/5";

                const content = document.createElement("p");
                content.textContent = review.content;

                const reviewDate = document.createElement("p");

                let date = "Unknown";

                if (review.createdAt) {
                    date = new Date(review.createdAt).toLocaleDateString();
                }

                reviewDate.textContent = "Date: " + date;

                reviewDiv.appendChild(gameTitle);
                reviewDiv.appendChild(rating);
                reviewDiv.appendChild(content);
                reviewDiv.appendChild(reviewDate);

                myReviews.appendChild(reviewDiv);
            }

        } catch (error) {

            console.log(error);
            alert("Unable to load profile.");

        }
    }

    loadProfile();
}
// ==============================
// Member 2: Game System
// ==============================

// Get all games from the server
async function loadGames() {

    console.log("loadGames is running!");

    const response = await fetch("/api/games");
    const result = await response.json();

    const gameList = document.getElementById("gameList");

    gameList.innerHTML = "";

    if (!result.success) {
        gameList.textContent = result.message;
        return;
    }

    const games = result.data;

    for (let i = 0; i < games.length; i++) {

        const game = games[i];

        const card = document.createElement("div");
        card.className = "game-card";

        const image = document.createElement("img");
        image.src = game.image;
        image.alt = game.title;

        const title = document.createElement("h2");
        title.textContent = game.title;

        const genre = document.createElement("p");
        genre.textContent = game.genre;

        const link = document.createElement("a");
        link.className = "button";
        link.textContent = "View Details";
        link.href = "gameDetails.html?id=" + game._id;

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(genre);
        card.appendChild(link);

        gameList.appendChild(card);
    }
}


// Get information about one game
async function loadGameDetails() {

    const params = new URLSearchParams(window.location.search);
    const gameId = params.get("id");

    const details = document.getElementById("gameDetails");

    if (!gameId) {
        details.textContent = "Game ID is missing.";
        return;
    }

    const response = await fetch("/api/games/" + gameId);
    const result = await response.json();

    if (!result.success) {
        details.textContent = result.message;
        return;
    }

    const game = result.data;

    const image = document.createElement("img");
    image.src = game.image;
    image.alt = game.title;

    const info = document.createElement("div");
    info.className = "game-info";

    const title = document.createElement("h1");
    title.textContent = game.title;

    const genre = document.createElement("p");
    genre.textContent = "Genre: " + game.genre;

    const description = document.createElement("p");
    description.textContent = game.description;

    info.appendChild(title);
    info.appendChild(genre);
    info.appendChild(description);

    details.innerHTML = "";
    details.appendChild(image);
    details.appendChild(info);

    loadGameReviews(gameId);
}


// Get all reviews for a specific game
async function loadGameReviews(gameId) {

    const response = await fetch("/api/reviews/game/" + gameId);
    const result = await response.json();

    const reviewList = document.getElementById("reviewList");

    reviewList.innerHTML = "";

    if (!result.success) {
        reviewList.textContent = result.message;
        return;
    }

    const reviews = result.data;

    if (reviews.length === 0) {
        reviewList.textContent = "No reviews yet.";
        return;
    }

    for (let i = 0; i < reviews.length; i++) {

        const review = reviews[i];

        const card = document.createElement("div");
        card.className = "review-card";

        const username = document.createElement("h3");
        username.textContent = review.username;

        const rating = document.createElement("p");
        rating.className = "rating";
        rating.textContent = "Rating: " + review.rating + "/5";

        const content = document.createElement("p");
        content.textContent = review.content;

        card.appendChild(username);
        card.appendChild(rating);
        card.appendChild(content);

        reviewList.appendChild(card);
    }
}

if (document.getElementById("gameList")) {
    loadGames().catch(function(error) {
        console.log(error);
        document.getElementById("gameList").textContent =
            "Unable to load games.";
    });
}

if (document.getElementById("gameDetails")) {
    loadGameDetails().catch(function(error) {
        console.log(error);
        document.getElementById("gameDetails").textContent =
            "Unable to load game information or reviews.";
    });
}