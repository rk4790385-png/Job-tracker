import React, { useMemo, useState } from "react";
import {
  WeatherClientError,
  WeatherSnapshot,
  fetchCurrentWeather,
} from "./services/weatherClient";

type ConditionFilter = "all" | "clear" | "cloudy" | "rain" | "snow" | "storm";

export const App: React.FC = () => {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<WeatherSnapshot | null>(null);
  const [history, setHistory] = useState<WeatherSnapshot[]>([]);
  const [conditionFilter, setConditionFilter] =
    useState<ConditionFilter>("all");
  const [minTemperature, setMinTemperature] = useState<number | "">("");

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      setIsLoading(true);
      const snapshot = await fetchCurrentWeather(query);
      setCurrent(snapshot);
      setHistory((prev) => {
        const existing = prev.filter((item) => item.id !== snapshot.id);
        return [snapshot, ...existing].slice(0, 6);
      });
    } catch (err) {
      if (err instanceof WeatherClientError) {
        setError(err.message);
      } else {
        setError("Something went wrong while fetching the weather.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const tempOk =
        minTemperature === "" || item.temperatureC >= Number(minTemperature);

      if (!tempOk) return false;

      if (conditionFilter === "all") return true;

      const label = item.condition.toLowerCase();

      switch (conditionFilter) {
        case "clear":
          return label.includes("sun") || label.includes("clear");
        case "cloudy":
          return label.includes("cloud");
        case "rain":
          return label.includes("rain") || label.includes("drizzle");
        case "snow":
          return label.includes("snow");
        case "storm":
          return (
            label.includes("storm") ||
            label.includes("thunder") ||
            label.includes("lightning")
          );
        default:
          return true;
      }
    });
  }, [history, conditionFilter, minTemperature]);

  const handleSelectFromHistory = (snapshot: WeatherSnapshot) => {
    setCurrent(snapshot);
    setQuery(snapshot.locationName);
  };

  return (
    <div className="weather-shell">
      <header className="weather-shell__header">
        <div className="weather-shell__brand">
          <span className="weather-shell__brand-mark" aria-hidden="true">
            ●
          </span>
          Nimbus Weather
        </div>
        <div className="weather-shell__meta">
          <span className="weather-shell__meta-label">Environment</span>
          <span className="weather-shell__meta-value">Production</span>
        </div>
      </header>

      <main className="weather-shell__main">
        <div className="weather-layout">
          <section className="weather-panel weather-panel--primary">
            <header className="weather-panel__header">
              <div>
                <h1 className="weather-heading-xl">Weather Console</h1>
                <p className="weather-text-muted">
                  Search any city to inspect live conditions with enterprise
                  grade clarity.
                </p>
              </div>
            </header>

            <form className="weather-search" onSubmit={handleSearch}>
              <div className="weather-search__field">
                <label
                  htmlFor="location"
                  className="weather-search__label"
                >
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  className="weather-input"
                  placeholder="Search by city, region, or coordinates"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <button
                type="submit"
                className="weather-button weather-button--primary"
                disabled={isLoading}
              >
                {isLoading ? "Fetching…" : "Get Weather"}
              </button>
            </form>

            <section className="weather-filters">
              <div className="weather-filters__group">
                <span className="weather-filters__label">Condition</span>
                <div className="weather-pills">
                  {(
                    ["all", "clear", "cloudy", "rain", "snow", "storm"] as const
                  ).map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={
                        value === conditionFilter
                          ? "weather-pill weather-pill--active"
                          : "weather-pill"
                      }
                      onClick={() => setConditionFilter(value)}
                    >
                      {value === "all"
                        ? "All"
                        : value.charAt(0).toUpperCase() + value.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="weather-filters__group">
                <label
                  htmlFor="min-temp"
                  className="weather-filters__label"
                >
                  Minimum temperature (°C)
                </label>
                <input
                  id="min-temp"
                  type="number"
                  className="weather-input weather-input--compact"
                  placeholder="Any"
                  value={minTemperature}
                  onChange={(event) => {
                    const value = event.target.value;
                    setMinTemperature(
                      value === "" ? "" : Number.parseFloat(value),
                    );
                  }}
                />
              </div>
            </section>

            {error && (
              <div className="weather-alert weather-alert--error">
                {error}
              </div>
            )}

            {current && (
              <section
                className="weather-card weather-card--current"
                aria-label="Current conditions"
              >
                <header className="weather-card__header">
                  <div>
                    <h2 className="weather-heading-lg">
                      {current.locationName}
                    </h2>
                    <p className="weather-text-subtle">
                      {[current.region, current.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                  <div className="weather-card__meta">
                    <span className="weather-chip">
                      {current.isDay ? "Daytime" : "Night"}
                    </span>
                    {current.observationTime && (
                      <span className="weather-card__timestamp">
                        Observed at {current.observationTime} (local)
                      </span>
                    )}
                  </div>
                </header>

                <div className="weather-card__body">
                  <div className="weather-card__primary-metric">
                    <div className="weather-card__temperature">
                      <span className="weather-card__temperature-value">
                        {Math.round(current.temperatureC)}
                      </span>
                      <span className="weather-card__temperature-unit">
                        °C
                      </span>
                    </div>
                    <p className="weather-text-strong">
                      Feels like {Math.round(current.feelsLikeC)}°C ·{" "}
                      {current.condition}
                    </p>
                  </div>

                  <dl className="weather-card__metrics">
                    <div className="weather-metric">
                      <dt>Humidity</dt>
                      <dd>{current.humidity}%</dd>
                    </div>
                    <div className="weather-metric">
                      <dt>Wind</dt>
                      <dd>{current.windKph} km/h</dd>
                    </div>
                  </dl>
                </div>
              </section>
            )}
          </section>

          <aside className="weather-panel weather-panel--secondary">
            <header className="weather-panel__header weather-panel__header--compact">
              <div>
                <h2 className="weather-heading-md">Recent locations</h2>
                <p className="weather-text-muted">
                  Filter and reuse the last few lookups.
                </p>
              </div>
            </header>

            {filteredHistory.length === 0 ? (
              <p className="weather-text-subtle">
                Once you start searching, your recent locations will appear
                here.
              </p>
            ) : (
              <ul className="weather-history">
                {filteredHistory.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="weather-history__item"
                      onClick={() => handleSelectFromHistory(item)}
                    >
                      <div className="weather-history__title">
                        <span className="weather-history__location">
                          {item.locationName}
                        </span>
                        <span className="weather-history__badge">
                          {item.temperatureC.toFixed(1)}°C
                        </span>
                      </div>
                      <div className="weather-history__meta">
                        <span>
                          {[item.region, item.country]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                        <span>{item.condition}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
};

