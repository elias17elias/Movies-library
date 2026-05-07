// declarations
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search");
const searchResults = document.querySelector(".search-results");
const favList = document.createElement("div");
const favIDs = new Set();

// local storage for fav list
if (window.localStorage.getItem("fav")) {
    favList.innerHTML = window.localStorage.getItem("fav");

    // add ids of movies to the fav list set
    for (let i = 0; i < favList.children.length; i++) {
        favIDs.add(favList.children[i].firstChild.id);
    }
}

// session storage for search results
if (window.sessionStorage.getItem("search")) {
    searchResults.innerHTML = window.sessionStorage.getItem("search");

    const cards = document.querySelectorAll(".card");
    cards.forEach(card => {
        card.onclick = getDetails;
    })
}

// add to fav function
document.addEventListener("click", function (e) {
    // check the clicked element if it's the add to favorite button
    if (e.target.classList.contains("add-fav")) {
        const addToFavBtn = e.target;
        addToFavBtn.classList.toggle("fav");

        // check if the movie in the favorite
        if (!favIDs.has(addToFavBtn.parentElement.parentElement.parentElement.id)) {
            // creat the holder and the card
            const cardHolder = document.createElement("div");
            cardHolder.classList.add("card-holder");
            const card = document.createElement("div");
            card.classList.add("card");
            // give the same id as the movie & the same info
            card.id = addToFavBtn.parentElement.parentElement.parentElement.id;
            card.innerHTML = addToFavBtn.parentElement.parentElement.parentElement.innerHTML;
            cardHolder.appendChild(card);
            // add to fav list and its set
            favList.appendChild(cardHolder);
            favIDs.add(addToFavBtn.parentElement.parentElement.parentElement.id);
        }
        else {
            // if it's in the fav list => delete from set and fav list
            favIDs.delete(addToFavBtn.parentElement.parentElement.parentElement.id);
            for (let i = 0; i < favList.children.length; i++){
                if (favList.children[i].firstChild.id === addToFavBtn.parentElement.parentElement.parentElement.id) {
                    favList.children[i].remove();
                    break;
                }
            }
        }
        // update local storage
        window.localStorage.setItem("fav", favList.innerHTML);
    }
});

// go back function (flip back)
document.addEventListener("click", function (e) {
    if (e.target.classList.contains("go-back")) {
        e.target.parentElement.parentElement.parentElement.classList.remove("flipped");
    }
});

// search and fetch
searchBtn.onclick = function () {
    getData(searchInput.value);
}

// get search results function
async function getData(search) {

    // empty the search results element
    searchResults.innerHTML = "";

    // correct the search input
    search = search.trim();
    search = search.replace(" ", "%20");

    // creating loader
    const loader = document.createElement("div");
    loader.id = "loader";
    searchResults.appendChild(loader);

    try {
        // fetch data and check the response
        let response = await fetch(`https://www.omdbapi.com/?apikey=abc63e30&s=${search}`);
        let data = await response.json()
        
        if (data.Error) {
            throw new Error(data.Error);
        }
        
        // set of search results ids (to avoid repeat the same movie)
        const searchIDs = new Set();
        // loop on fetched data
        for (let i = 0; i < data.Search.length; i++) {

            if (searchIDs.has(data.Search[i].imdbID)) continue; // avoid repeating

            // add to the set
            searchIDs.add(data.Search[i].imdbID);

            // creating the card
            const cardHolder = document.createElement("div");
            cardHolder.classList.add("card-holder");
            const card = document.createElement("div");
            card.id = data.Search[i].imdbID;
            card.classList.add("card");
            card.innerHTML = `<div class='front'>
                            <img src='${data.Search[i].Poster}' alt='poster'>
                            <h3>${data.Search[i].Title}</h3>
                            <div>${data.Search[i].Year}</div>
                            </div>
                            <div class='back'></div>`;
            cardHolder.appendChild(card);
            searchResults.appendChild(cardHolder);

            // get details of the movie when it's clicked
            card.onclick = getDetails;
        }
    } catch (error) {
        // handling errors
        const errorMessage = document.createElement("div");
        console.error(error.message);
        
        // network errore
        if (error.message === 'Failed to fetch') {
            errorMessage.innerHTML = "No Network ! <br> check your connection and try again";
        }
        // search input error
        else {
            errorMessage.innerHTML = "No Results Found !";
        }
        errorMessage.classList.add("error-message");
        searchResults.appendChild(errorMessage);
    } finally {
        // remove loader and update session storage
        loader.remove();
        window.sessionStorage.setItem("search", searchResults.innerHTML);
    }
}

// details function
async function getDetails(e) {
    
    // select the back face and flip the card
    const back = this.lastChild;
    this.classList.add("flipped");

    // check if the data is fetched before
    if (back.children.length > 0) return; //if fetched => stop the function

    // creating loader
    const loader = document.createElement("div");
    loader.id = "details-loader";
    this.appendChild(loader);

    try {
        // fetch data and check the response
        let response = await fetch(`https://www.omdbapi.com/?apikey=abc63e30&i=${this.id}`);
        let data = await response.json();
        if (!response.ok) {
            throw new Error(data.message);
        }

        // check if the rate is available
        let rate;
        if (data.Ratings.length > 0) {
            rate = data.Ratings[0].Value;
        }
        else {
            rate = "unknown";
        }

        // put the data in back face
        back.innerHTML = `<h3>${data.Title}</h3>
                                    <p>${data.Genre}</p>
                                    <p>${data.Plot}</p>
                                    <div>imdb rating ${rate}</div>
                                    <div>
                                        <i class='fas fa-arrow-left go-back'></i>
                                        <i class='far fa-heart add-fav'></i>
                                    </div>`;
        
        // check if the movie is in favorite (for the add to favorite button style)
        if (favIDs.has(this.id)) {
            document.querySelector(`#${this.id} .add-fav`).classList.add("fav");
        }
    }
    catch (error) {
        // handling error (network error)
        const card = this;
        const errorMessage = document.createElement("div");
        errorMessage.classList.add("error-message");
        errorMessage.innerHTML = "Something went wrong ! <br> check your connection and try again";
        errorMessage.style.transform = "translate(-50%,-50%) rotateY(180deg)"; //rotate because the card is flipped

        // wait till the card is flipped
        setTimeout(() => {
            card.appendChild(errorMessage);
        }, 500)

        // flip back after 5s
        setTimeout(() => {
            errorMessage.remove();
            card.classList.remove("flipped");
        }, 5500)
    } finally {
        // remove the loader
        loader.remove();
    }
}
