import { CATEGORY_META } from "./api.js";

const TRANSPORT_OPTIONS = [
    { name: "Cab",     icon: "🚕", multiplier: 2.8, speed: 35 },
    { name: "Auto",    icon: "🛺", multiplier: 1.6, speed: 28 },
    { name: "Bike",    icon: "🏍️", multiplier: 1.2, speed: 40 },
    { name: "Shuttle", icon: "🚌", multiplier: 0.9, speed: 22 },
    { name: "Cycle",   icon: "🚲", multiplier: 0.4, speed: 14 },
    { name: "Walk",    icon: "🚶", multiplier: 0.0, speed: 5  },
];
const BASE_FARE = 50;

function makeFallbackSVG(category) {
    const meta  = CATEGORY_META[category] || { emoji: "📍", color: "#2563eb" };
    const color = meta.color;
    // Returns a data-URI SVG — always visible, zero network
    return `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
          <defs>
            <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:${color};stop-opacity:1"/>
              <stop offset="100%" style="stop-color:#050810;stop-opacity:1"/>
            </linearGradient>
          </defs>
          <rect width="400" height="220" fill="url(#g)"/>
          <text x="200" y="125" font-size="64" text-anchor="middle" dominant-baseline="middle">${meta.emoji}</text>
        </svg>`
    )}`;
}

export function displayPlaces(places, category) {
    const container = document.getElementById("results");
    container.innerHTML = "";

    if (!places || places.length === 0) {
        const km = document.getElementById("rangeDisplay").textContent;
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <p>No places found within <strong>${km} km</strong>.<br>Try increasing the range slider.</p>
            </div>`;
        return;
    }

    const sorted = [...places].sort(
        (a, b) => a.properties._distanceKm - b.properties._distanceKm
    );

    const meta     = CATEGORY_META[category] || { emoji: "📍", label: "Place" };
    const catLabel = `${meta.emoji} ${meta.label}`;
    const fallback = makeFallbackSVG(category);

    const fragment = document.createDocumentFragment();

    sorted.forEach((place, index) => {
        const p       = place.properties;
        const name    = p.name    || "Unnamed Place";
        const address = p.formatted || p.address_line2 || "Address not available";
        const distKm  = p._distanceKm.toFixed(2);
        const imgSrc  = p._photoUrl || fallback;

        const card = document.createElement("div");
        card.className = "place-card";
        card.style.animationDelay = `${index * 0.05}s`;

        card.innerHTML = `
            <div class="card-img-wrap">
                <img
                    class="card-img"
                    src="${imgSrc}"
                    alt="Map view of ${name}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${fallback}'"
                >
                <span class="card-badge">${catLabel}</span>
                <span class="card-dist-badge">📍 ${distKm} km</span>
            </div>
            <div class="card-body">
                <h3 class="card-name">${name}</h3>
                <p class="card-address">${address}</p>
                <button class="card-transport-btn"
                        data-name="${name}"
                        data-dist="${distKm}">
                    🚗 How to get there
                </button>
            </div>`;

        fragment.appendChild(card);
    });

    container.appendChild(fragment);
}

export function showLoading() {
    document.getElementById("results").innerHTML = `
        <div class="loading-state">
            <div class="loader"></div>
            <p>Finding nearby places…</p>
        </div>`;
}

export function openTransportModal(placeName, distKm) {
    const dist = parseFloat(distKm) || 1;

    document.getElementById("modalPlaceName").textContent = placeName;
    document.getElementById("modalDistance").textContent  = `${dist} km from your location`;

    const grid = document.getElementById("transportGrid");
    grid.innerHTML = "";

    TRANSPORT_OPTIONS.map(opt => {
        const price = opt.multiplier === 0
            ? "Free 🎉"
            : `₹${Math.round(BASE_FARE + opt.multiplier * dist * 10)}`;
        const mins  = Math.round((dist / opt.speed) * 60);
        const time  = mins < 60 ? `~${mins} min` : `~${Math.floor(mins/60)}h ${mins%60}m`;

        const card = document.createElement("div");
        card.className = "transport-card";
        card.innerHTML = `
            <div class="transport-icon">${opt.icon}</div>
            <div class="transport-name">${opt.name}</div>
            <div class="transport-time">${time}</div>
            <div class="transport-price">${price}</div>`;
        return card;
    }).forEach(c => grid.appendChild(c));

    document.getElementById("modalOverlay").classList.add("open");
}

export function closeTransportModal() {
    document.getElementById("modalOverlay").classList.remove("open");
}