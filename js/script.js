import { geocodeCity, fetchNearbyPlaces, reverseGeocode } from "./api.js";
import { displayPlaces, showLoading, openTransportModal, closeTransportModal } from "./ui.js";

let state = {
    lat:       null,
    lon:       null,
    category:  "catering.cafe",
    rangeKm:   5,
    allPlaces: [],   
};

const searchBtn    = document.getElementById("searchBtn");
const locateBtn    = document.getElementById("locateBtn");
const cityInput    = document.getElementById("cityInput");
const rangeSlider  = document.getElementById("rangeSlider");
const rangeDisplay = document.getElementById("rangeDisplay");
const themeToggle  = document.getElementById("themeToggle");
const modalOverlay = document.getElementById("modalOverlay");
const modalClose   = document.getElementById("modalClose");
const results      = document.getElementById("results");

const savedTheme = localStorage.getItem("navora-theme") || "dark";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
});

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("navora-theme", theme);
    themeToggle.querySelector(".toggle-icon").textContent = theme === "dark" ? "☀" : "☾";
}

updateSliderFill(state.rangeKm);

rangeSlider.addEventListener("input", () => {
    state.rangeKm = parseInt(rangeSlider.value);
    rangeDisplay.textContent = state.rangeKm;
    updateSliderFill(state.rangeKm);

    if (state.allPlaces.length > 0) {
        const filtered = state.allPlaces.filter(
            f => f.properties._distanceKm <= state.rangeKm
        );
        displayPlaces(filtered, state.category);
    }
});

function updateSliderFill(km) {
    const pct = ((km - 1) / 29) * 100;
    rangeSlider.style.background =
        `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--border-track) ${pct}%)`;
}

document.getElementById("categoryPills").addEventListener("click", e => {
    const pill = e.target.closest(".pill");
    if (!pill) return;

    document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    state.category = pill.dataset.category;

    if (state.lat !== null) fetchAndStore();
});

searchBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) { shake(cityInput); return; }

    showLoading();

    const geo = await geocodeCity(city);
    if (!geo) {
        results.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>City not found. Try a different name.</p></div>`;
        return;
    }

    state.lat = geo.lat;
    state.lon = geo.lon;
    fetchAndStore();
});

cityInput.addEventListener("keydown", e => { if (e.key === "Enter") searchBtn.click(); });

locateBtn.addEventListener("click", () => {
    if (!navigator.geolocation) { alert("Geolocation not supported."); return; }

    showLoading();
    navigator.geolocation.getCurrentPosition(
        async pos => {
            state.lat = pos.coords.latitude;
            state.lon = pos.coords.longitude;
            const city = await reverseGeocode(state.lat, state.lon);
            cityInput.value = city;
            fetchAndStore();
        },
        () => {
            results.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><p>Location access denied. Enter a city manually.</p></div>`;
        }
    );
});

async function fetchAndStore() {
    showLoading();

    const allData = await fetchNearbyPlaces(
        state.lat, state.lon, state.category
    );

    state.allPlaces = allData;

    const filtered = state.allPlaces.filter(
        f => f.properties._distanceKm <= state.rangeKm
    );

    displayPlaces(filtered, state.category);
}

results.addEventListener("click", e => {
    const btn = e.target.closest(".card-transport-btn");
    if (!btn) return;
    openTransportModal(btn.dataset.name, btn.dataset.dist);
});

modalClose.addEventListener("click", closeTransportModal);
modalOverlay.addEventListener("click", e => { if (e.target === modalOverlay) closeTransportModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeTransportModal(); });

function shake(el) {
    el.style.animation = "none";
    el.offsetHeight;
    el.style.animation = "shake 0.4s ease";
    el.addEventListener("animationend", () => (el.style.animation = ""), { once: true });
}
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
@keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)}
    60%{transform:translateX(-5px)}
    80%{transform:translateX(5px)}
}`;
document.head.appendChild(shakeStyle);