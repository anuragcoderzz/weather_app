async function getWeather() {
    const city = document.getElementById("cityInput").value.trim() || "Delhi";
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;
    
    try {
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            alert("Bhai city nahi mila! Sahi naam likh 😅");
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;

        const res = await fetch(weatherUrl);
        const data = await res.json();

        document.getElementById("cityName").innerText = `${name}, ${country}`;
        document.getElementById("date").innerText = new Date().toLocaleDateString('en-IN', {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});

        const currentCode = data.current.weather_code;
        document.getElementById("temperature").innerHTML = `${Math.round(data.current.temperature_2m)}°C`;
        document.getElementById("description").innerText = getWeatherDesc(currentCode);
        document.getElementById("humidity").innerText = `${data.current.relative_humidity_2m}%`;
        document.getElementById("wind").innerText = `${Math.round(data.current.wind_speed_10m)} km/h`;
        document.getElementById("feelsLike").innerText = `${Math.round(data.current.temperature_2m)}°C`;
        document.getElementById("weatherIcon").src = getIcon(currentCode);

        const forecastDiv = document.getElementById("forecast");
        forecastDiv.innerHTML = "";
        for (let i = 0; i < 5; i++) {
            const dayCode = data.daily.weather_code[i];
            const date = new Date(data.daily.time[i]);
            const card = document.createElement("div");
            card.className = "day-card";
            card.innerHTML = `
                <h3>${date.toLocaleDateString('en', {weekday: 'short'})}</h3>
                <img src="${getIcon(dayCode)}" alt="weather">
                <div class="temp">${Math.round(data.daily.temperature_2m_max[i])}°</div>
                <small>${Math.round(data.daily.temperature_2m_min[i])}° min</small>
                <p style="font-size:12px;margin-top:5px;opacity:0.8">${getWeatherDesc(dayCode)}</p>
            `;
            forecastDiv.appendChild(card);
        }

        document.getElementById("weatherCard").style.display = "block";
    } catch (err) {
        alert("Internet slow hai bhai! Refresh kar le 😅");
    }
}

function getIcon(code) {
    if (code === 0) return "https://cdn-icons-png.flaticon.com/128/1163/1163661.png";
    if ([1, 2].includes(code)) return "https://cdn-icons-png.flaticon.com/128/1163/1163624.png";
    if ([3, 45, 48].includes(code)) return "https://cdn-icons-png.flaticon.com/128/1163/1163632.png";
    if ([61, 63, 65, 80, 81, 82].includes(code)) return "https://cdn-icons-png.flaticon.com/128/1163/1163651.png";
    if ([95, 96, 99].includes(code)) return "https://cdn-icons-png.flaticon.com/128/1163/1163646.png";
    return "https://cdn-icons-png.flaticon.com/128/1163/1163661.png";
}

function getWeatherDesc(code) {
    const desc = {0:"Clear Sky",1:"Mainly Clear",2:"Partly Cloudy",3:"Overcast",45:"Fog",48:"Rime Fog",51:"Light Drizzle",53:"Drizzle",55:"Heavy Drizzle",61:"Light Rain",63:"Rain",65:"Heavy Rain",80:"Rain Showers",81:"Heavy Showers",82:"Violent Showers",95:"Thunderstorm",96:"Thunderstorm + Hail",99:"Heavy Thunderstorm"};
    return desc[code] || "Weather";
}

document.getElementById("themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("light");
    const icon = document.querySelector("#themeToggle i");
    icon.classList.toggle("fa-moon");
    icon.classList.toggle("fa-sun");
});

document.getElementById("cityInput").addEventListener("keypress", e => { if (e.key === "Enter") getWeather(); });
window.onload = () => { getWeather(); particlesJS.load('particles-js', 'https://cdn.jsdelivr.net/npm/particles.js@2.0.0/demo/particles.json'); };