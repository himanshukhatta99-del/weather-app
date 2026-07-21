import React, { useState, useEffect } from "react";
import "./App.css";

const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function App() {
  const [city, setCity] = useState("");
  const [searchedCity, setSearchedCity] = useState("London");

  const [units, setUnits] = useState("metric");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchWeather(searchedCity);
    fetchForecast(searchedCity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchedCity, units]);

  function fetchWeather(cityName) {
    setIsLoading(true);
    setErrorMessage("");

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      cityName
    )}&units=${units}&appid=${API_KEY}`;

    fetch(url)
      .then(async (response) => {
        const data = await response.json();

        console.log("Weather API response:", data);

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch weather data."
          );
        }

        return data;
      })
      .then((data) => {
        setWeather(data);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Weather error:", error);
        setErrorMessage(error.message);
        setWeather(null);
        setIsLoading(false);
      });
  }

  function fetchForecast(cityName) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
      cityName
    )}&units=${units}&appid=${API_KEY}`;

    fetch(url)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch forecast.");
        }

        return data;
      })
      .then((data) => {
        if (!data.list) {
          setForecast([]);
          return;
        }

        const middayReadings = data.list.filter((reading) =>
          reading.dt_txt.includes("12:00:00")
        );

        setForecast(middayReadings);
      })
      .catch((error) => {
        console.error("Forecast error:", error);
        setForecast([]);
      });
  }

  function handleSearch(event) {
    event.preventDefault();

    if (city.trim() === "") return;

    setSearchedCity(city.trim());
    setCity("");
  }

  function formatDay(dateText) {
    const date = new Date(dateText);
    return DAY_LABELS[date.getDay()];
  }

  const unitSymbol = units === "metric" ? "°C" : "°F";

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">☀️ Weather Now</span>
      </header>

      <section className="hero">
        <h1>Check Any City's Weather</h1>

        <p className="hero-subtitle">
          A simple weather lookup built with React and the OpenWeather API.
        </p>

        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search city..."
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {isLoading && <p className="status">Loading...</p>}

        {errorMessage && (
          <p className="status error">
            {errorMessage}
          </p>
        )}

        {weather && !isLoading && !errorMessage && (
          <>
            <div className="current-row">
              <div className="location-block">
                <span className="pin">📍</span>

                <span>
                  {weather.name}, {weather.sys.country}
                </span>
              </div>

              <div className="unit-toggle">
                <button
                  className={units === "metric" ? "active" : ""}
                  onClick={() => setUnits("metric")}
                >
                  °C
                </button>

                <button
                  className={units === "imperial" ? "active" : ""}
                  onClick={() => setUnits("imperial")}
                >
                  °F
                </button>
              </div>
            </div>

            <div className="big-temp">
              {Math.round(weather.main.temp)}
              {unitSymbol}

              <span className="condition">
                {weather.weather[0].description}
              </span>
            </div>

            {forecast.length > 0 && (
              <div className="forecast-strip">
                {forecast.map((day, index) => (
                  <div className="forecast-day" key={day.dt}>
                    <span className="day-label">
                      {index === 0
                        ? "Today"
                        : formatDay(day.dt_txt)}
                    </span>

                    <span className="day-icon">
                      {day.weather[0].main === "Clear"
                        ? "☀️"
                        : "☁️"}
                    </span>

                    <span className="day-temp">
                      {Math.round(day.main.temp)}°
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default App;