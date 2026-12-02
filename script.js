// This array will store all the movies from videos.json.
let movies = [];

// This gets the movies that the user saved before.
let myList = JSON.parse(localStorage.getItem("myList")) || [];


// FUNCTION 1: Load movies from the JSON file.

async function loadMovies() {

    try {

        let loadingMessage = document.getElementById("loadingMessage");
        if (loadingMessage) {
            loadingMessage.textContent = "Loading movies...";
        }

        // Fetch gets the information from videos.json.
        let response = await fetch("videos.json");

        if (!response.ok) {
            throw new Error("Movies could not be loaded.");
        }

        // Convert the JSON information into JavaScript data.
        movies = await response.json();

        if (loadingMessage) {
            loadingMessage.textContent = "";
        }

        // Display movies on pages that have a movie container.
        if (document.getElementById("movieContainer")) {
            displayMovies(movies);
        }

        if (document.getElementById("myListContainer")) {
            displayMyList();
        }

        if (document.getElementById("statusMessage")) {
            document.getElementById("statusMessage").textContent =
                movies.length + " titles available.";
        }

        showFeaturedMovie();

    } catch (error) {

        let loadingMessage = document.getElementById("loadingMessage");
        if (loadingMessage) {
            loadingMessage.textContent =
                "The movies could not be loaded. Please use Live Server.";
        }

        console.log(error);

    }

}


// FUNCTION 2: Display movies on the page.

function displayMovies(movieArray) {

    let container = document.getElementById("movieContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (movieArray.length == 0) {

        container.innerHTML =
            "<p class='text-warning'>No movies were found.</p>";

        return;
    }

    // Go through each movie in the array.
    for (let i = 0; i < movieArray.length; i++) {

        let movie = movieArray[i];

        let saved = false;

        // Check whether this movie is already in My List.
        for (let j = 0; j < myList.length; j++) {

            if (myList[j].id == movie.id) {
                saved = true;
            }

        }

        let buttonText = "Add to My List";

        if (saved == true) {
            buttonText = "Remove from My List";
        }

        let buttonClass = "btn-warning";

        if (saved == true) {
            buttonClass = "btn-secondary";
        }

        // Create one movie card.
        let card = document.createElement("div");

        card.className = "col-6 col-md-4 col-lg-3";

        card.innerHTML = `
            <div class="movie-card">

                <img src="${movie.image}"
                     alt="Illustrative picture for ${movie.title}"
                     class="movie-poster">

                <div class="movie-info">

                    <span class="movie-genre">${movie.genre}</span>

                    <h5>${movie.title}</h5>

                    <p>${movie.year} | ${movie.duration}</p>

                    <button class="btn btn-outline-light btn-sm w-100 mb-2"
                            onclick="showDetails(${movie.id})">
                        View Details
                    </button>

                    <button class="btn ${buttonClass} btn-sm w-100"
                            onclick="toggleMyList(${movie.id})">
                        ${buttonText}
                    </button>

                </div>

            </div>
        `;

        container.appendChild(card);

    }

}


// FUNCTION 3: Search and filter movies.

function searchMovies() {

    let searchText = document.getElementById("searchInput").value.toLowerCase();

    let selectedGenre = document.getElementById("genreFilter").value;

    let selectedType = document.getElementById("typeFilter").value;

    let filteredMovies = [];

    // Check every movie to see whether it matches the search.
    for (let i = 0; i < movies.length; i++) {

        let movie = movies[i];

        let title = movie.title.toLowerCase();

        let description = movie.description.toLowerCase();

        let matchesSearch = title.includes(searchText) ||
                            description.includes(searchText);

        let matchesGenre = selectedGenre == "all" ||
                           movie.genre == selectedGenre;

        let matchesType = selectedType == "all" ||
                          movie.type == selectedType;

        if (matchesSearch && matchesGenre && matchesType) {

            filteredMovies.push(movie);

        }

    }

    displayMovies(filteredMovies);

    let status = document.getElementById("statusMessage");

    if (status) {
        status.textContent = filteredMovies.length + " movie(s) found.";
    }

}


// FUNCTION 4: Show more information about a movie.

function showDetails(id) {

    let selectedMovie = null;

    for (let i = 0; i < movies.length; i++) {

        if (movies[i].id == id) {
            selectedMovie = movies[i];
        }

    }

    if (selectedMovie == null) {
        return;
    }

    document.getElementById("modalTitle").textContent = selectedMovie.title;

    let videoSection = "";

    if (selectedMovie.trailer != "") {

        videoSection = `
            <div class="ratio ratio-16x9 mt-3">
                <video controls>
                    <source src="${selectedMovie.trailer}" type="video/mp4">
                    Your browser does not support video playback.
                </video>
            </div>

            <p class="small text-secondary mt-2">
                This is a sample video for demonstrating the player.
                It is not a trailer for the fictional movie.
            </p>
        `;

    } else {

        videoSection = "<p class='text-secondary mt-3'>No sample video is available for this title.</p>";

    }

    document.getElementById("modalBody").innerHTML = `

        <img src="${selectedMovie.image}"
             alt="Picture for ${selectedMovie.title}"
             class="img-fluid rounded mb-3">

        <h4>${selectedMovie.title}</h4>

        <p class="text-warning">
            ${selectedMovie.genre} |
            ${selectedMovie.year} |
            ${selectedMovie.duration}
        </p>

        <p>${selectedMovie.description}</p>

        ${videoSection}

    `;

    let modal = new bootstrap.Modal(document.getElementById("movieModal"));

    modal.show();

}


// FUNCTION 5: Add or remove a movie from My List.

function toggleMyList(id) {

    let selectedMovie = null;

    for (let i = 0; i < movies.length; i++) {

        if (movies[i].id == id) {
            selectedMovie = movies[i];
        }

    }

    if (selectedMovie == null) {
        return;
    }

    let movieFound = false;
    let moviePosition = -1;

    // Check whether the movie is already saved.
    for (let i = 0; i < myList.length; i++) {

        if (myList[i].id == id) {
            movieFound = true;
            moviePosition = i;
        }

    }

    if (movieFound == false) {

        // Add the movie to the list.
        myList.push(selectedMovie);

        showInteractionMessage(selectedMovie.title + " added to My List.");

    } else {

        // Remove the movie from the list.
        myList.splice(moviePosition, 1);

        showInteractionMessage(selectedMovie.title + " removed from My List.");

    }

    // Save the list in localStorage.
    localStorage.setItem("myList", JSON.stringify(myList));

    displayMovies(movies);
    displayMyList();

}


function showInteractionMessage(message) {

    let messageArea = document.getElementById("interactionMessage");

    if (!messageArea) {
        return;
    }

    messageArea.textContent = message;
    messageArea.classList.remove("d-none");

    window.setTimeout(function() {
        messageArea.classList.add("d-none");
    }, 3000);

}


function clearMyList() {

    if (myList.length == 0) {
        return;
    }

    if (!window.confirm("Remove all titles from My List?")) {
        return;
    }

    myList = [];
    localStorage.setItem("myList", JSON.stringify(myList));
    displayMyList();
    displayMovies(movies);
    showInteractionMessage("Your My List has been cleared.");

}


// FUNCTION 6: Display the saved movies.

function displayMyList() {

    let container = document.getElementById("myListContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    let count = document.getElementById("myListCount");
    if (count) {
        count.textContent = myList.length + (myList.length == 1 ? " title saved" : " titles saved");
    }

    let clearButton = document.getElementById("clearMyListButton");
    if (clearButton) {
        clearButton.classList.toggle("d-none", myList.length == 0);
    }

    if (myList.length == 0) {

        container.innerHTML = `
            <div class="col-12">
                <div class="empty-message">
                    <p class="mb-3">Your watchlist is empty. Save titles from Browse and they will appear here.</p>
                    <a href="browse.html" class="btn btn-warning">Browse Movies</a>
                </div>
            </div>
        `;

        return;
    }

    for (let i = 0; i < myList.length; i++) {

        let movie = myList[i];

        let card = document.createElement("div");

        card.className = "col-6 col-md-4 col-lg-3";

        card.innerHTML = `
            <div class="movie-card">

                <img src="${movie.image}"
                     alt="Picture for ${movie.title}"
                     class="movie-poster">

                <div class="movie-info">

                    <span class="movie-genre">${movie.genre} | ${movie.type}</span>

                    <h5>${movie.title}</h5>

                    <p>${movie.year} | ${movie.duration}</p>

                    <p>${movie.description}</p>

                    <button class="btn btn-outline-light btn-sm w-100 mb-2"
                            onclick="showDetails(${movie.id})">
                        View Details
                    </button>

                    <button class="btn btn-danger btn-sm w-100"
                            onclick="toggleMyList(${movie.id})">
                        Remove from My List
                    </button>

                </div>

            </div>
        `;

        container.appendChild(card);

    }

}


// FUNCTION 7: Display the featured movie on the home page.

function showFeaturedMovie() {

    let featuredArea = document.getElementById("featuredMovie");

    if (!featuredArea) {
        return;
    }

    let featuredMovie = movies[0];

    if (!featuredMovie) {
        return;
    }

    featuredArea.innerHTML = `

        <p class="small-title">FEATURED MOVIE</p>

        <h1>${featuredMovie.title}</h1>

        <p class="hero-text">${featuredMovie.description}</p>

        <button class="btn btn-warning btn-lg"
                onclick="showDetails(${featuredMovie.id})">
            <i class="bi bi-play-fill"></i> View Details
        </button>

    `;

}


// FORM VALIDATION

let signInForm = document.getElementById("demoForm");

if (signInForm) {

    signInForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let name = document.getElementById("userName").value.trim();

        let email = document.getElementById("userEmail").value.trim();

        let message = document.getElementById("formMessage");

        if (name.length < 2) {

            message.textContent = "Please enter a name with at least 2 characters.";

            message.className = "mt-3 text-danger";

        } else if (!email.includes("@") || !email.includes(".")) {

            message.textContent = "Please enter a correct email address.";

            message.className = "mt-3 text-danger";

        } else {

            message.textContent =
                "Thank you, " + name + ". The demonstration form was submitted successfully. No account was created.";

            message.className = "mt-3 text-success";

            signInForm.reset();

        }

    });

}


// SEARCH EVENTS

let searchBox = document.getElementById("searchInput");

if (searchBox) {

    searchBox.addEventListener("input", searchMovies);

}


// GENRE FILTER EVENT

let genreBox = document.getElementById("genreFilter");

if (genreBox) {

    genreBox.addEventListener("change", searchMovies);

}


// CONTENT TYPE FILTER EVENT

let typeBox = document.getElementById("typeFilter");

if (typeBox) {

    typeBox.addEventListener("change", searchMovies);

}


// Start loading the movies when the page opens.

loadMovies();
