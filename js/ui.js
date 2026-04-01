export function displayPlaces(places) {
    let container = document.getElementById("results");

    container.innerHTML = "";

    if (places.length === 0) {
        container.innerHTML = "<p>No places found</p>";
        return;
    }

    let html = "";

    for (let i = 0; i < places.length; i++) {
        let name = places[i].properties.name;

        if (!name) {
            name = "No Name";
        }

        html += `
            <div style="border:1px solid black; padding:10px; margin:10px;">
                <h3>${name}</h3>
            </div>
        `;
    }

    container.innerHTML = html;
}