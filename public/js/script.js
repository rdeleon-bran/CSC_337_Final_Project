console.log("script.js is connected!");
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

// Member 2: Game System
async function loadGames() {
    const gameList = document.getElementById("gameList");
    try {
        const response = await fetch("/api/games");
        const result = await response.json();
        gameList.innerHTML = "";
        if (!result.success) { gameList.textContent = result.message; return; }
        const games = result.data;
        if (games.length === 0) { gameList.textContent = "No games found."; return; }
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
            card.append(image, title, genre, link);
            gameList.appendChild(card);
        }
    } catch (error) { gameList.textContent = "Unable to load games."; }
}

async function loadGameDetails() {
    const params = new URLSearchParams(window.location.search);
    const gameId = params.get("id");
    const details = document.getElementById("gameDetails");
    const submit = document.querySelector("#reviewForm button[type=submit]");
    if (submit) submit.disabled = true;
    if (!gameId) { details.textContent = "Game ID is missing."; return; }
    try {
        const response = await fetch("/api/games/" + encodeURIComponent(gameId));
        const result = await response.json();
        if (!result.success) { details.textContent = result.message; return; }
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
        info.append(title, genre, description);
        details.innerHTML = "";
        details.append(image, info);
        if (submit) submit.disabled = false;
        await loadGameReviews(gameId);
    } catch (error) { details.textContent = "Unable to load game information."; }
}

async function loadGameReviews(gameId) {
    const reviewList = document.getElementById("reviewList");
    try {
        const response = await fetch("/api/reviews/game/" + encodeURIComponent(gameId));
        const result = await response.json();
        reviewList.innerHTML = "";
        if (!result.success) { reviewList.textContent = result.message; return; }
        if (result.data.length === 0) { reviewList.textContent = "No reviews yet."; return; }
        for (let i = 0; i < result.data.length; i++) {
            const review = result.data[i];
            const card = document.createElement("div");
            card.className = "review-card";
            const username = document.createElement("h3");
            username.textContent = review.username;
            const rating = document.createElement("p");
            rating.className = "rating";
            rating.textContent = "Rating: " + review.rating + "/5";
            const content = document.createElement("p");
            content.textContent = review.content;
            card.append(username, rating, content);
            reviewList.appendChild(card);
        }
    } catch (error) { reviewList.textContent = "Unable to load reviews."; }
}

// ==============================
// Member 3: Review System
// ==============================
async function submitReview(event) {
    event.preventDefault();
    const gameId = new URLSearchParams(window.location.search).get("id");
    const rating = Number(document.getElementById("rating").value);
    const content = document.getElementById("content").value;
    const isAnonymous = document.getElementById("isAnonymous").checked;
    const message = document.getElementById("reviewMessage");
    const button = event.currentTarget.querySelector("button[type=submit]");
    button.disabled = true;
    try {
        const response = await fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gameId, rating, content, isAnonymous })
        });
        const result = await response.json();
        message.textContent = result.message;
        if (result.success) {
            document.getElementById("reviewForm").reset();
            await loadGameReviews(gameId);
        }
    } catch (error) { message.textContent = "Unable to submit review."; }
    finally { button.disabled = false; }
}

async function loadMyReviews() {
    const reviewList = document.getElementById("myReviewList");
    try {
        const response = await fetch("/api/reviews/my");
        const result = await response.json();
        reviewList.innerHTML = "";
        if (!result.success) { reviewList.textContent = result.message; return; }
        const reviews = result.data;
        if (reviews.length === 0) { reviewList.textContent = "You have not written any reviews."; return; }
        for (let i = 0; i < reviews.length; i++) {
            const review = reviews[i];
            const card = document.createElement("div");
            card.className = "review-card";
            const title = document.createElement("h3");
            title.textContent = review.gameTitle;
            const rating = document.createElement("p");
            rating.className = "rating";
            rating.textContent = "Rating: " + review.rating + "/5";
            const content = document.createElement("p");
            content.textContent = review.content;
            const anonymous = document.createElement("p");
            anonymous.textContent = review.isAnonymous ? "Posted anonymously" : "Posted publicly";
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = function() { editReview(review); };
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.onclick = function() { deleteReview(review._id); };
            card.append(title, rating, content, anonymous, editButton, deleteButton);
            reviewList.appendChild(card);
        }
    } catch (error) { reviewList.textContent = "Unable to load your reviews."; }
}

async function editReview(review) {
    const newRating = prompt("Enter a new rating (1-5):", review.rating);
    if (newRating === null) return;
    const content = prompt("Edit your review:", review.content);
    if (content === null) return;
    const anonymousInput = prompt("Post anonymously? Enter yes or no:", review.isAnonymous ? "yes" : "no");
    if (anonymousInput === null) return;
    const choice = anonymousInput.trim().toLowerCase();
    if (choice !== "yes" && choice !== "no") { alert("Please enter yes or no."); return; }
    const rating = Number(newRating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || content.trim() === "") {
        alert("Enter a rating from 1 to 5 and non-empty review content."); return;
    }
    const message = document.getElementById("myReviewMessage");
    try {
        const response = await fetch("/api/reviews/" + review._id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating, content, isAnonymous: choice === "yes" })
        });
        const result = await response.json();
        message.textContent = result.message;
        if (result.success) await loadMyReviews();
    } catch (error) { message.textContent = "Unable to update review."; }
}

async function deleteReview(reviewId) {
    if (!confirm("Are you sure you want to delete this review?")) return;
    const message = document.getElementById("myReviewMessage");
    try {
        const response = await fetch("/api/reviews/" + reviewId, { method: "DELETE" });
        const result = await response.json();
        message.textContent = result.message;
        if (result.success) await loadMyReviews();
    } catch (error) { message.textContent = "Unable to delete review."; }
}


// Run functions only on the matching pages.
if (document.getElementById("gameList")) loadGames();
if (document.getElementById("gameDetails")) loadGameDetails();
if (document.querySelector("form#reviewForm")) {
    document.getElementById("reviewForm").addEventListener("submit", submitReview);
}
if (document.getElementById("myReviewList")) loadMyReviews();
