const favList = document.querySelector(".fav-list");

// get the cards from local storage
if (window.localStorage.getItem("fav")) {
    favList.innerHTML = window.localStorage.getItem("fav");
}

const cards = document.querySelectorAll(".card");
const goBackBtns = document.querySelectorAll(".go-back");
const addToFavBtns = document.querySelectorAll(".add-fav");

// flip function
cards.forEach(card => {
    card.onclick = function (e) {
        if (e.target.classList.contains("go-back")) {
            return;
        }
        card.classList.add("flipped");
    }
});

// flip back function
goBackBtns.forEach(goBackBtn => {
    goBackBtn.onclick = function () {
        this.parentElement.parentElement.parentElement.classList.remove("flipped");
    }
});

// remove from fav list function
addToFavBtns.forEach(addToFavBtn => {
    addToFavBtn.onclick = function () {
        // remove the movie card
        this.parentElement.parentElement.parentElement.parentElement.remove();

        // update local storage
        window.localStorage.setItem("fav", favList.innerHTML);
    }
})
