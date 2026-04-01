import { fetchPlaces } from "./api.js";
import { displayPlaces } from "./ui.js";

let btn = document.getElementById("searchBtn");

btn.addEventListener("click", async function () {

    let city = document.getElementById("cityInput").value.trim();

    if (!city) {
        alert("Enter a city");
        return;
    }

    document.getElementById("results").innerHTML = "Loading...";

    let places = await fetchPlaces(city);

    displayPlaces(places);
});