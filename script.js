
 // ← put your real key here
const apiKey = "40bf167e966e0c8b7e4604b938da40f1";

document.addEventListener("DOMContentLoaded", () => {
 const drawer = document.getElementById("drawer");
  const forecastList = document.getElementById("forecastList");
  const cityInput = document.getElementById("cityInput");
  const recentSearchesDiv = document.getElementById("recentSearches");

  const celsiusBtn = document.getElementById("celsiusBtn");
  const fahrenheitBtn = document.getElementById("fahrenheitBtn");

  let currentTemp = 0;

  let currentUnit = localStorage.getItem("weatherUnit") || "C";
  let savedCity = localStorage.getItem("lastCity") || "Belgrade";

  let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];

  highlightActiveButton();
  renderRecentSearches();

  cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      getWeather(cityInput.value.trim());
    }
  });

  window.handleSearchClick = function () {
    getWeather(cityInput.value.trim());
  };

  function getWeather(city) {

    if (!city) return;

    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`)
      .then(res => res.json())
      .then(data => {

        if (data.cod !== 200) {
          alert("City not found");
          return;
        }

        localStorage.setItem("lastCity", data.name);

        // 🔥 Save to recent cities (no duplicates)
        if (!recentCities.includes(data.name)) {
          recentCities.unshift(data.name);
          if (recentCities.length > 5) {
            recentCities.pop();
          }
          localStorage.setItem("recentCities", JSON.stringify(recentCities));
        }

        renderRecentSearches();

        currentTemp = data.main.temp;
        updateTemperature();

        document.getElementById("cityName").innerText = data.name;
        document.getElementById("weatherDesc").innerText =
          data.weather[0].description;

        cityInput.value = "";
      });

    // 🔥 5 DAY FORECAST
    fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`)
      .then(res => res.json())
      .then(data => {

        forecastList.innerHTML = "";

        for (let i = 0; i < 40; i += 8) {
          const day = data.list[i];

          forecastList.innerHTML += `
            <div class="bg-white/10 p-4 rounded-lg mt-4">
              <p>${new Date(day.dt_txt).toDateString()}</p>
              <p>${Math.round(day.main.temp)}°C</p>
              <p>${day.weather[0].description}</p>
            </div>
          `;
        }
      });
  }

  function renderRecentSearches() {
    recentSearchesDiv.innerHTML = "";

    recentCities.forEach(city => {
      recentSearchesDiv.innerHTML += `
        <button onclick="getWeather('${city}')"
          class="px-3 py-1 bg-white/20 rounded-full text-sm hover:bg-white/30 transition">
          ${city}
        </button>
      `;
    });
  }

  function updateTemperature() {
    let displayTemp = currentUnit === "C"
      ? Math.round(currentTemp)
      : Math.round((currentTemp * 9 / 5) + 32);

    document.getElementById("temp").innerHTML =
      displayTemp + `<sup class='text-3xl'>°${currentUnit}</sup>`;
  }

  function highlightActiveButton() {
    if (currentUnit === "C") {
      celsiusBtn.classList.add("bg-white/30");
      fahrenheitBtn.classList.remove("bg-white/30");
    } else {
      fahrenheitBtn.classList.add("bg-white/30");
      celsiusBtn.classList.remove("bg-white/30");
    }
  }

  celsiusBtn.addEventListener("click", () => {
    currentUnit = "C";
    localStorage.setItem("weatherUnit", "C");
    updateTemperature();
    highlightActiveButton();
  });

  fahrenheitBtn.addEventListener("click", () => {
    currentUnit = "F";
    localStorage.setItem("weatherUnit", "F");
    updateTemperature();
    highlightActiveButton();
  });  
  
  window.openDrawer = function () {
    drawer.style.right = "0";
    rightContent.style.display = "none";
  };

  window.closeDrawer = function () {
    drawer.style.right = "-400px";
    rightContent.style.display = "block";
  };

  window.getWeather = getWeather;

  getWeather(savedCity);

});