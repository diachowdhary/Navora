let API_KEY = "bed657986813497ca18f4069a297fd0c";

export async function fetchPlaces(city) {
    try {
        let geoResponse = await fetch(
    "https://api.geoapify.com/v1/geocode/search?text=" + encodeURIComponent(city) + "&apiKey=" + API_KEY
);

        let geoData = await geoResponse.json();

        if (!geoData.features || geoData.features.length === 0) {
            console.log("No location found");
            return [];
        }

        let lat = geoData.features[0].properties.lat;
        let lon = geoData.features[0].properties.lon;

        console.log("lat:", lat, "lon:", lon);

        let placesResponse = await fetch(
            "https://api.geoapify.com/v2/places?categories=catering.cafe&filter=circle:" 
            + lon + "," + lat + ",5000&limit=10&apiKey=" + API_KEY
        );

        let placesData = await placesResponse.json();

        console.log("places data:", placesData);

        return placesData.features;

    } catch (error) {
        console.log("something went wrong", error);
        return [];
    }
}