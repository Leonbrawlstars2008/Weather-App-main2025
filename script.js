const input = document.querySelector(".input");
const searchBtn = document.querySelector(".search-btn");

const card = document.querySelector(".card.weather");
const errorBox = document.querySelector(".error");

const tempEl = document.querySelector(".temp");
const cityEl = document.querySelector(".city");
const descEl = document.querySelector(".description");
const feelsEl = document.querySelector(".feels");
const windEl = document.querySelector(".wind");
const humidityEl = document.querySelector(".humidity");
const iconEl = document.querySelector(".big-icon");

const iconMap = {
  Clear: "wi-day-sunny",
  Clouds: "wi-cloudy",
  Rain: "wi-rain",
  Snow: "wi-snow",
  Thunderstorm: "wi-thunderstorm",
  Drizzle: "wi-sprinkle",
  Mist: "wi-fog"
};

function showError(msg){
  errorBox.style.display = "block";
  errorBox.querySelector("p").textContent = msg;
  card.style.display = "none";
}

function hideError(){
  errorBox.style.display = "none";
}


async function getCoords(city){
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) return null;
  return data.results[0];
}

async function getWeather(city){
  const cityRaw = (city || "").trim();
  if (!cityRaw) return showError("Введите название города");

  const coords = await getCoords(cityRaw);
  if (!coords) return showError("Город не найден");

  const { latitude, longitude, name, country } = coords;

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m&temperature_unit=celsius&windspeed_unit=kmh&timezone=auto`);
    const data = await res.json();
    if (!data.current_weather) return showError("Погода недоступна");

    const cw = data.current_weather;

   
    let humidityText = "--";
    if (data.hourly && data.hourly.time && data.hourly.relativehumidity_2m) {
      const idx = data.hourly.time.indexOf(cw.time);
      if (idx !== -1) humidityText = data.hourly.relativehumidity_2m[idx] + "%";
    }

    tempEl.innerHTML = Math.round(cw.temperature) + "°";
    feelsEl.innerHTML = "--°";
    windEl.innerHTML = cw.windspeed + " km/h";
    humidityEl.innerHTML = humidityText;
    cityEl.innerHTML = `${name}${country ? ", " + country : ""}`;
    descEl.innerHTML = cw.weathercode; 

  
    const code = cw.weathercode;
    if (code === 0) iconEl.className = "wi wi-day-sunny big-icon";
    else if ([1,2,3].includes(code)) iconEl.className = "wi wi-day-cloudy big-icon";
    else if ([45,48].includes(code)) iconEl.className = "wi wi-fog big-icon";
    else if ((code>=51 && code<=67) || (code>=80 && code<=86)) iconEl.className = "wi wi-rain big-icon";
    else if (code>=71 && code<=77) iconEl.className = "wi wi-snow big-icon";
    else if (code>=95) iconEl.className = "wi wi-thunderstorm big-icon";
    else iconEl.className = "wi wi-cloud big-icon";

    card.style.display = "block";
    hideError();
  } catch(e){
    console.error(e);
    showError("Ошибка получения погоды");
  }
}

searchBtn.addEventListener("click", () => {
  getWeather(input.value);
  input.value = "";
});

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    getWeather(input.value);
    input.value = "";
  }
});
async function getCoords(city) {

  let res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`);
  let data = await res.json();

  
  if (!data.results || data.results.length === 0) {
    res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru`);
    data = await res.json();
  }

  if (!data.results || data.results.length === 0) return null;
  return data.results[0];
}

