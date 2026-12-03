
// ==============================
// Member 2: Game System
// ==============================

// Get all games from the server
async function loadGames() {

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