// your code goes here
/* =========================================================
   CONFIG
========================================================= */

const GEO_API =
  "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
  "https://api.open-meteo.com/v1/forecast";


/* =========================================================
   STATE
========================================================= */

const state = {

  city: "Chennai",

  latitude: null,

  longitude: null,

  weather: null,

  unit: "c"

};


/* =========================================================
   ELEMENTS
========================================================= */

const searchForm =
  document.querySelector("#searchForm");

const cityInput =
  document.querySelector("#cityInput");

const clearSearch =
  document.querySelector("#clearSearch");

const loadingScreen =
  document.querySelector("#loadingScreen");

const errorMessage =
  document.querySelector("#errorMessage");

const locationName =
  document.querySelector("#locationName");

const heroDate =
  document.querySelector("#heroDate");

const currentTemp =
  document.querySelector("#currentTemp");

const tempUnit =
  document.querySelector("#tempUnit");

const currentCondition =
  document.querySelector("#currentCondition");

const feelsLike =
  document.querySelector("#feelsLike");

const highTemp =
  document.querySelector("#highTemp");

const lowTemp =
  document.querySelector("#lowTemp");

const updatedAt =
  document.querySelector("#updatedAt");

const humidityValue =
  document.querySelector("#humidityValue");

const humidityMeter =
  document.querySelector("#humidityMeter");

const humidityText =
  document.querySelector("#humidityText");

const windValue =
  document.querySelector("#windValue");

const windArrow =
  document.querySelector("#windArrow");

const windDirection =
  document.querySelector("#windDirection");

const uvValue =
  document.querySelector("#uvValue");

const uvText =
  document.querySelector("#uvText");

const pressureValue =
  document.querySelector("#pressureValue");

const visibilityValue =
  document.querySelector("#visibilityValue");

const rainValue =
  document.querySelector("#rainValue");

const sunrise =
  document.querySelector("#sunrise");

const sunset =
  document.querySelector("#sunset");

const dayLength =
  document.querySelector("#dayLength");

const hourlyList =
  document.querySelector("#hourlyList");

const weekList =
  document.querySelector("#weekList");

const citiesGrid =
  document.querySelector("#citiesGrid");


/* =========================================================
   WEATHER CODES
========================================================= */

const weatherCodes = {

  0: {
    text: "Clear sky",
    type: "sun"
  },

  1: {
    text: "Mainly clear",
    type: "sun-cloud"
  },

  2: {
    text: "Partly cloudy",
    type: "sun-cloud"
  },

  3: {
    text: "Overcast",
    type: "cloud"
  },

  45: {
    text: "Foggy",
    type: "fog"
  },

  48: {
    text: "Foggy",
    type: "fog"
  },

  51: {
    text: "Light drizzle",
    type: "rain"
  },

  53: {
    text: "Drizzle",
    type: "rain"
  },

  55: {
    text: "Heavy drizzle",
    type: "rain"
  },

  61: {
    text: "Light rain",
    type: "rain"
  },

  63: {
    text: "Rain",
    type: "rain"
  },

  65: {
    text: "Heavy rain",
    type: "rain"
  },

  71: {
    text: "Light snow",
    type: "snow"
  },

  73: {
    text: "Snow",
    type: "snow"
  },

  75: {
    text: "Heavy snow",
    type: "snow"
  },

  80: {
    text: "Rain showers",
    type: "rain"
  },

  81: {
    text: "Rain showers",
    type: "rain"
  },

  82: {
    text: "Heavy showers",
    type: "rain"
  },

  95: {
    text: "Thunderstorm",
    type: "storm"
  },

  96: {
    text: "Thunderstorm",
    type: "storm"
  },

  99: {
    text: "Thunderstorm",
    type: "storm"
  }

};


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
  "DOMContentLoaded",
  () => {

    cityInput.value = state.city;

    updateDate();

    loadWeather(state.city);

  }
);


/* =========================================================
   SEARCH
========================================================= */

searchForm.addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const city =
      cityInput.value.trim();

    if (!city) {

      showError(
        "Please enter a city name."
      );

      return;
    }

    loadWeather(city);

  }
);


/* =========================================================
   CLEAR SEARCH
========================================================= */

cityInput.addEventListener(
  "input",
  () => {

    clearSearch.style.display =
      cityInput.value
        ? "block"
        : "none";

  }
);


clearSearch.addEventListener(
  "click",
  () => {

    cityInput.value = "";

    clearSearch.style.display =
      "none";

    cityInput.focus();

  }
);


/* =========================================================
   UNIT SWITCH
========================================================= */

document.querySelectorAll(".unit")
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        const unit =
          button.dataset.unit;

        if (unit === state.unit) {
          return;
        }

        state.unit = unit;

        document
          .querySelectorAll(".unit")
          .forEach(item => {

            item.classList.toggle(
              "active",
              item.dataset.unit === unit
            );

          });

        renderDashboard();

      }
    );

  });


/* =========================================================
   LOAD WEATHER
========================================================= */

async function loadWeather(city) {

  showLoading();

  hideError();

  try {

    const location =
      await getLocation(city);

    state.city =
      location.name;

    state.latitude =
      location.latitude;

    state.longitude =
      location.longitude;


    const weather =
      await getWeather(
        location.latitude,
        location.longitude
      );


    state.weather = weather;


    renderDashboard();

    cityInput.value =
      location.name;

    localStorage.setItem(
      "weather-city",
      location.name
    );

  }

  catch (error) {

    console.error(error);

    showError(
      error.message ||
      "Unable to load weather data."
    );

  }

  finally {

    hideLoading();

  }

}


/* =========================================================
   GEOCODING
========================================================= */

async function getLocation(city) {

  const url =
    `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;


  const response =
    await fetch(url);


  if (!response.ok) {

    throw new Error(
      "The location service is currently unavailable."
    );

  }


  const data =
    await response.json();


  if (
    !data.results ||
    data.results.length === 0
  ) {

    throw new Error(
      `No city found for "${city}". Try another location.`
    );

  }


  return data.results[0];

}


/* =========================================================
   WEATHER API
========================================================= */

async function getWeather(
  latitude,
  longitude
) {

  const params =
    new URLSearchParams({

      latitude,

      longitude,

      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "weather_code",
        "surface_pressure",
        "wind_speed_10m",
        "wind_direction_10m",
        "visibility"
      ].join(","),

      hourly: [
        "temperature_2m",
        "precipitation_probability",
        "weather_code"
      ].join(","),

      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "sunrise",
        "sunset",
        "uv_index_max",
        "precipitation_probability_max"
      ].join(","),

      timezone: "auto",

      forecast_days: 7,

      wind_speed_unit: "kmh",

      temperature_unit: "celsius"

    });


  const response =
    await fetch(
      `${WEATHER_API}?${params}`
    );


  if (!response.ok) {

    throw new Error(
      "Weather service is currently unavailable."
    );

  }


  return response.json();

}


/* =========================================================
   RENDER DASHBOARD
========================================================= */

function renderDashboard() {

  const data =
    state.weather;

  if (!data) {
    return;
  }

  renderHero(data);

  renderHighlights(data);

  renderHourly(data);

  renderSun(data);

  renderWeek(data);

  renderOtherCities();

}


/* =========================================================
   HERO
========================================================= */

function renderHero(data) {

  const current =
    data.current;

  const daily =
    data.daily;

  const weather =
    getWeatherInfo(
      current.weather_code
    );


  locationName.textContent =
    state.city;


  const date =
    new Date(
      current.time
    );


  heroDate.textContent =
    date.toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        month: "long",
        day: "numeric"
      }
    );


  currentTemp.textContent =
    formatTemperature(
      current.temperature_2m
    );


  tempUnit.textContent =
    state.unit === "c"
      ? "°C"
      : "°F";


  feelsLike.textContent =
    formatTemperature(
      current.apparent_temperature
    ) +
    (
      state.unit === "c"
        ? "°C"
        : "°F"
    );


  currentCondition.textContent =
    weather.text;


  highTemp.textContent =
    formatTemperature(
      daily.temperature_2m_max[0]
    ) +
    "°";


  lowTemp.textContent =
    formatTemperature(
      daily.temperature_2m_min[0]
    ) +
    "°";


  updatedAt.textContent =
    formatTime(current.time);


  document.querySelector(
    "#mainWeatherIcon"
  ).innerHTML =
    weatherIcon(
      weather.type
    );

}


/* =========================================================
   HIGHLIGHTS
========================================================= */

function renderHighlights(data) {

  const current =
    data.current;

  const daily =
    data.daily;


  /* HUMIDITY */

  const humidity =
    Math.round(
      current.relative_humidity_2m
    );


  humidityValue.textContent =
    `${humidity}%`;


  humidityMeter.style.width =
    `${humidity}%`;


  humidityText.textContent =
    getHumidityText(humidity);


  /* WIND */

  const wind =
    Math.round(
      current.wind_speed_10m
    );


  windValue.textContent =
    `${wind} km/h`;


  const direction =
    degreesToDirection(
      current.wind_direction_10m
    );


  windDirection.textContent =
    direction.label;


  windArrow.textContent =
    direction.arrow;


  /* UV */

  const uv =
    Math.round(
      daily.uv_index_max[0]
    );


  uvValue.textContent =
    uv;


  uvText.textContent =
    getUVText(uv);


  /* PRESSURE */

  pressureValue.textContent =
    `${Math.round(
      current.surface_pressure
    )} hPa`;


  /* VISIBILITY */

  visibilityValue.textContent =
    `${Math.round(
      current.visibility / 1000
    )} km`;


  /* RAIN */

  rainValue.textContent =
    `${daily.precipitation_probability_max[0]}%`;

}


/* =========================================================
   HOURLY FORECAST
========================================================= */

function renderHourly(data) {

  const hourly =
    data.hourly;

  const currentTime =
    data.current.time;


  let startIndex =
    hourly.time.findIndex(
      time =>
        time >= currentTime
    );


  if (startIndex < 0) {
    startIndex = 0;
  }


  const hours =
    hourly.time.slice(
      startIndex,
      startIndex + 8
    );


  hourlyList.innerHTML =
    "";


  hours.forEach(
    (time, index) => {

      const actualIndex =
        startIndex + index;


      const weather =
        getWeatherInfo(
          hourly.weather_code[
            actualIndex
          ]
        );


      const temp =
        formatTemperature(
          hourly.temperature_2m[
            actualIndex
          ]
        );


      const rain =
        hourly.precipitation_probability[
          actualIndex
        ] || 0;


      const card =
        document.createElement(
          "div"
        );


      card.className =
        "hour";


      if (index === 0) {

        card.classList.add(
          "active"
        );

      }


      card.innerHTML = `

        <span class="hour-time">
          ${
            index === 0
              ? "Now"
              : formatHour(time)
          }
        </span>

        <div class="hour-icon">
          ${weatherIcon(
            weather.type
          )}
        </div>

        <strong class="hour-temp">
          ${temp}°
        </strong>

        <span class="hour-rain">
          ${rain}%
        </span>

      `;


      hourlyList.appendChild(
        card
      );

    }
  );

}


/* =========================================================
   SUN
========================================================= */

function renderSun(data) {

  const sunriseTime =
    data.daily.sunrise[0];

  const sunsetTime =
    data.daily.sunset[0];


  sunrise.textContent =
    formatTime(
      sunriseTime
    );


  sunset.textContent =
    formatTime(
      sunsetTime
    );


  dayLength.textContent =
    calculateDayLength(
      sunriseTime,
      sunsetTime
    );

}


/* =========================================================
   WEEK
========================================================= */

function renderWeek(data) {

  const daily =
    data.daily;


  weekList.innerHTML =
    "";


  daily.time.forEach(
    (date, index) => {

      const weather =
        getWeatherInfo(
          daily.weather_code[index]
        );


      const row =
        document.createElement(
          "div"
        );


      row.className =
        "week-row";


      row.innerHTML = `

        <div class="week-day">
          ${
            index === 0
              ? "Today"
              : formatDay(date)
          }
        </div>

        <div class="week-date">
          ${formatShortDate(date)}
        </div>

        <div class="week-weather">

          <div>
            ${weatherIcon(
              weather.type
            )}
          </div>

          <span class="week-condition">
            ${weather.text}
          </span>

        </div>

        <div class="week-temp">
          ${formatTemperature(
            daily.temperature_2m_max[index]
          )}°
        </div>

        <div class="week-low">
          ${formatTemperature(
            daily.temperature_2m_min[index]
          )}°
        </div>

      `;


      weekList.appendChild(
        row
      );

    }
  );

}


/* =========================================================
   OTHER CITIES
========================================================= */

const otherCities = [

  {
    name: "Dubai",
    country: "UAE",
    latitude: 25.2048,
    longitude: 55.2708
  },

  {
    name: "London",
    country: "UK",
    latitude: 51.5072,
    longitude: -0.1276
  },

  {
    name: "Tokyo",
    country: "Japan",
    latitude: 35.6762,
    longitude: 139.6503
  },

  {
    name: "New York",
    country: "USA",
    latitude: 40.7128,
    longitude: -74.0060
  }

];


async function renderOtherCities() {

  citiesGrid.innerHTML =
    "";


  const cards =
    otherCities.map(
      city =>
        createCitySkeleton(city)
    );


  cards.forEach(
    card =>
      citiesGrid.appendChild(card)
  );


  await Promise.all(
    otherCities.map(
      async (city, index) => {

        try {

          const data =
            await getWeather(
              city.latitude,
              city.longitude
            );


          updateCityCard(
            cards[index],
            city,
            data
          );

        }

        catch (error) {

          cards[index].innerHTML = `
            <span class="city-name">
              ${city.name}
            </span>

            <span class="city-country">
              Weather unavailable
            </span>
          `;

        }

      }
    )
  );

}


/* =========================================================
   CITY CARD
========================================================= */

function createCitySkeleton(city) {

  const card =
    document.createElement(
      "article"
    );


  card.className =
    "city-card";


  card.innerHTML = `

    <div class="city-name">
      ${city.name}
    </div>

    <div class="city-country">
      ${city.country}
    </div>

    <div class="city-temp">
      ...
    </div>

    <div class="city-condition">
      Loading
    </div>

  `;


  return card;

}


function updateCityCard(
  card,
  city,
  data
) {

  const current =
    data.current;


  const weather =
    getWeatherInfo(
      current.weather_code
    );


  card.innerHTML = `

    <div class="city-name">
      ${city.name}
    </div>

    <div class="city-country">
      ${city.country}
    </div>

    <div class="city-temp">
      ${formatTemperature(
        current.temperature_2m
      )}°
    </div>

    <div class="city-condition">
      ${weather.text}
    </div>

    <div class="city-icon">
      ${weatherIcon(
        weather.type
      )}
    </div>

  `;

}


/* =========================================================
   WEATHER INFORMATION
========================================================= */

function getWeatherInfo(code) {

  return (
    weatherCodes[code] ||
    {
      text: "Unknown",
      type: "cloud"
    }
  );

}


/* =========================================================
   WEATHER SVG
========================================================= */

function weatherIcon(type) {

  const common =
    `class="weather-svg"
     viewBox="0 0 80 80"
     aria-hidden="true"`;


  if (type === "sun") {

    return `

      <svg ${common}>

        <circle
          cx="40"
          cy="40"
          r="13"
          fill="#F4BE35"
          stroke="none"
        />

        <g
          stroke="#F4BE35"
          stroke-width="4"
        >

          <path d="M40 8v8"/>
          <path d="M40 64v8"/>
          <path d="M8 40h8"/>
          <path d="M64 40h8"/>

          <path d="m17 17 6 6"/>
          <path d="m57 57 6 6"/>
          <path d="m63 17-6 6"/>
          <path d="m23 57-6 6"/>

        </g>

      </svg>

    `;

  }


  if (type === "sun-cloud") {

    return `

      <svg ${common}>

        <circle
          cx="51"
          cy="28"
          r="12"
          fill="#F4BE35"
          stroke="none"
        />

        <g
          stroke="#F4BE35"
          stroke-width="3"
        >

          <path d="M51 8v6"/>
          <path d="M51 42v6"/>
          <path d="M31 28h6"/>
          <path d="M65 28h6"/>

        </g>


        <path
          d="M23 55h34a10 10 0 0 0 0-20 14 14 0 0 0-27 5 8 8 0 0 0-7 15Z"
          fill="#8994A6"
          stroke="#8994A6"
        />

      </svg>

    `;

  }


  if (type === "rain") {

    return `

      <svg ${common}>

        <path
          d="M20 47h39a11 11 0 0 0 0-22 15 15 0 0 0-29 5 9 9 0 0 0-10 17Z"
          fill="#8994A6"
          stroke="#8994A6"
        />

        <path
          d="M29 55l-4 9"
          stroke="#4AA8FF"
          stroke-width="4"
        />

        <path
          d="M42 55l-4 9"
          stroke="#4AA8FF"
          stroke-width="4"
        />

        <path
          d="M55 55l-4 9"
          stroke="#4AA8FF"
          stroke-width="4"
        />

      </svg>

    `;

  }


  if (type === "storm") {

    return `

      <svg ${common}>

        <path
          d="M20 43h39a11 11 0 0 0 0-22 15 15 0 0 0-29 5 9 9 0 0 0-10 17Z"
          fill="#8994A6"
          stroke="#8994A6"
        />

        <path
          d="m41 40-10 17h8l-3 15 13-20h-8l7-12Z"
          fill="#7138F2"
          stroke="none"
        />

      </svg>

    `;

  }


  if (type === "snow") {

    return `

      <svg ${common}>

        <path
          d="M20 40h39a11 11 0 0 0 0-22 15 15 0 0 0-29 5 9 9 0 0 0-10 17Z"
          fill="#8994A6"
          stroke="#8994A6"
        />

        <g
          stroke="#AFC8E8"
          stroke-width="3"
        >

          <path d="M28 53v14"/>
          <path d="M22 60h12"/>
          <path d="m24 56 8 8"/>
          <path d="m32 56-8 8"/>

        </g>

      </svg>

    `;

  }


  return `

    <svg ${common}>

      <path
        d="M20 48h39a11 11 0 0 0 0-22 15 15 0 0 0-29 5 9 9 0 0 0-10 17Z"
        fill="#8994A6"
        stroke="#8994A6"
      />

    </svg>

  `;

}


/* =========================================================
   TEMPERATURE
========================================================= */

function formatTemperature(celsius) {

  if (state.unit === "f") {

    return Math.round(
      (celsius * 9 / 5) + 32
    );

  }

  return Math.round(celsius);

}


/* =========================================================
   HUMIDITY TEXT
========================================================= */

function getHumidityText(value) {

  if (value < 35) {
    return "Dry air";
  }

  if (value < 60) {
    return "Comfortable";
  }

  if (value < 75) {
    return "Moderately humid";
  }

  return "High humidity";

}


/* =========================================================
   UV TEXT
========================================================= */

function getUVText(value) {

  if (value <= 2) {
    return "Low";
  }

  if (value <= 5) {
    return "Moderate";
  }

  if (value <= 7) {
    return "High";
  }

  if (value <= 10) {
    return "Very high";
  }

  return "Extreme";

}


/* =========================================================
   WIND DIRECTION
========================================================= */

function degreesToDirection(degrees) {

  const directions = [

    {
      label: "N",
      arrow: "↑"
    },

    {
      label: "NE",
      arrow: "↗"
    },

    {
      label: "E",
      arrow: "→"
    },

    {
      label: "SE",
      arrow: "↘"
    },

    {
      label: "S",
      arrow: "↓"
    },

    {
      label: "SW",
      arrow: "↙"
    },

    {
      label: "W",
      arrow: "←"
    },

    {
      label: "NW",
      arrow: "↖"
    }

  ];


  const index =
    Math.round(
      degrees / 45
    ) % 8;


  return directions[index];

}


/* =========================================================
   DATE
========================================================= */

function updateDate() {

  const now =
    new Date();


  heroDate.textContent =
    now.toLocaleDateString(
      "en-US",
      {
        weekday: "long",
        month: "long",
        day: "numeric"
      }
    );

}


/* =========================================================
   TIME
========================================================= */

function formatTime(value) {

  const date =
    new Date(value);


  return date.toLocaleTimeString(
    "en-US",
    {
      hour: "numeric",
      minute: "2-digit"
    }
  );

}


function formatHour(value) {

  const date =
    new Date(value);


  return date.toLocaleTimeString(
    "en-US",
    {
      hour: "numeric"
    }
  );

}


/* =========================================================
   DAY
========================================================= */

function formatDay(value) {

  const date =
    new Date(value);


  return date.toLocaleDateString(
    "en-US",
    {
      weekday: "short"
    }
  );

}


function formatShortDate(value) {

  const date =
    new Date(value);


  return date.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric"
    }
  );

}


/* =========================================================
   DAY LENGTH
========================================================= */

function calculateDayLength(
  start,
  end
) {

  const sunriseTime =
    new Date(start);

  const sunsetTime =
    new Date(end);


  const difference =
    sunsetTime - sunriseTime;


  const minutes =
    Math.floor(
      difference / 60000
    );


  const hours =
    Math.floor(
      minutes / 60
    );


  const remaining =
    minutes % 60;


  return `${hours}h ${remaining}m`;

}


/* =========================================================
   LOADING
========================================================= */

function showLoading() {

  loadingScreen.classList.add(
    "show"
  );

}


function hideLoading() {

  loadingScreen.classList.remove(
    "show"
  );

}


/* =========================================================
   ERROR
========================================================= */

function showError(message) {

  errorMessage.textContent =
    message;

  errorMessage.classList.add(
    "show"
  );

}


function hideError() {

  errorMessage.textContent =
    "";

  errorMessage.classList.remove(
    "show"
  );

}