const API_KEY = "bed657986813497ca18f4069a297fd0c";

export const CATEGORY_META = {
    "catering.cafe":          { emoji: "☕", color: "#7c4d2f", label: "Café" },
    "sport.fitness":          { emoji: "🏋️", color: "#1a4f6e", label: "Gym" },
    "education.library":      { emoji: "📚", color: "#2d4a22", label: "Library" },
    "catering.restaurant":    { emoji: "🍽️", color: "#6e2a1a", label: "Restaurant" },
    "healthcare.pharmacy":    { emoji: "💊", color: "#1a4a4a", label: "Pharmacy" },
    "commercial.supermarket": { emoji: "🛒", color: "#3a2a6e", label: "Market" },
};


function buildMapThumb(fLon, fLat) {
    const w = 400, h = 220, zoom = 17;
    const color = encodeURIComponent("#2563eb");
    return (
        `https://maps.geoapify.com/v1/staticmap` +
        `?style=osm-bright-smooth` +
        `&width=${w}&height=${h}` +
        `&center=lonlat:${fLon},${fLat}` +
        `&zoom=${zoom}` +
        `&marker=lonlat:${fLon},${fLat};color:${color};size:medium` +
        `&apiKey=${API_KEY}`
    );
}


export async function geocodeCity(city) {
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(city)}&apiKey=${API_KEY}`;
    const res  = await fetch(url);
    const data = await res.json();
    if (!data.features || data.features.length === 0) return null;
    const p = data.features[0].properties;
    return { lat: p.lat, lon: p.lon };
}


export async function fetchNearbyPlaces(lat, lon, category = "catering.cafe") {
    const MAX_M = 30_000;
    const url =
        `https://api.geoapify.com/v2/places` +
        `?categories=${category}` +
        `&filter=circle:${lon},${lat},${MAX_M}` +
        `&limit=50` +
        `&apiKey=${API_KEY}`;

    const res  = await fetch(url);
    const data = await res.json();
    if (!data.features) return [];

    return data.features.map((feature) => {
        const fLat = feature.geometry.coordinates[1];
        const fLon = feature.geometry.coordinates[0];
        feature.properties._distanceKm = haversine(lat, lon, fLat, fLon);
        feature.properties._photoUrl   = buildMapThumb(fLon, fLat);
        return feature;
    });
}


export async function reverseGeocode(lat, lon) {
    const url  = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${API_KEY}`;
    const res  = await fetch(url);
    const data = await res.json();
    if (!data.features || data.features.length === 0) return "Your Location";
    const p = data.features[0].properties;
    return p.city || p.town || p.county || "Your Location";
}

function haversine(lat1, lon1, lat2, lon2) {
    const R    = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a    =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function deg2rad(d) { return d * (Math.PI / 180); }