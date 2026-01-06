"use client";

import { useState, useEffect, useCallback } from "react";

interface WeatherData {
  current: {
    temperature: number;
    weatherCode: number;
    isDay: boolean;
  };
  daily: {
    date: string;
    weatherCode: number;
    tempMax: number;
    tempMin: number;
  }[];
  location: string;
}

interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// Weather codes that indicate sunny/clear conditions
const SUNNY_CODES = [0, 1]; // Clear sky, Mainly clear

const weatherDescriptions: Record<number, { label: string; icon: string }> = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Foggy", icon: "🌫️" },
  48: { label: "Rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌧️" },
  53: { label: "Drizzle", icon: "🌧️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌧️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  71: { label: "Slight snow", icon: "❄️" },
  73: { label: "Snow", icon: "❄️" },
  75: { label: "Heavy snow", icon: "❄️" },
  80: { label: "Rain showers", icon: "🌦️" },
  81: { label: "Rain showers", icon: "🌦️" },
  82: { label: "Heavy showers", icon: "🌦️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
};

function getWeatherInfo(code: number) {
  return weatherDescriptions[code] || { label: "Unknown", icon: "🌡️" };
}

function AnimatedSun({ isCurrentlySunny }: { isCurrentlySunny: boolean }) {
  return (
    <div className="sun-container">
      <div className={`sun ${isCurrentlySunny ? "sunny-now" : ""}`}>
        <div className="sun-face">
          <div className="eyes">
            <div className="eye left"></div>
            <div className="eye right"></div>
          </div>
          <div className="mouth"></div>
        </div>
      </div>
      <div className="rays">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="ray" style={{ "--i": i } as React.CSSProperties}></div>
        ))}
      </div>
    </div>
  );
}

function CountdownDisplay({ time, targetDate }: { time: CountdownTime; targetDate: string }) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  };

  return (
    <div className="countdown-container">
      <h2 className="countdown-label">Next sunny day arrives in</h2>
      <div className="countdown-grid">
        <div className="countdown-item">
          <span className="countdown-number">{String(time.days).padStart(2, "0")}</span>
          <span className="countdown-unit">days</span>
        </div>
        <span className="countdown-separator">:</span>
        <div className="countdown-item">
          <span className="countdown-number">{String(time.hours).padStart(2, "0")}</span>
          <span className="countdown-unit">hours</span>
        </div>
        <span className="countdown-separator">:</span>
        <div className="countdown-item">
          <span className="countdown-number">{String(time.minutes).padStart(2, "0")}</span>
          <span className="countdown-unit">mins</span>
        </div>
        <span className="countdown-separator">:</span>
        <div className="countdown-item">
          <span className="countdown-number">{String(time.seconds).padStart(2, "0")}</span>
          <span className="countdown-unit">secs</span>
        </div>
      </div>
      <p className="target-date">{formatDate(targetDate)}</p>
    </div>
  );
}

function CurrentWeather({ weather }: { weather: WeatherData }) {
  const info = getWeatherInfo(weather.current.weatherCode);

  return (
    <div className="current-weather">
      <div className="weather-location">{weather.location}</div>
      <div className="weather-main">
        <span className="weather-icon">{info.icon}</span>
        <span className="weather-temp">{Math.round(weather.current.temperature)}°</span>
      </div>
      <div className="weather-desc">{info.label}</div>
    </div>
  );
}

function ForecastStrip({ daily }: { daily: WeatherData["daily"] }) {
  return (
    <div className="forecast-strip">
      {daily.slice(0, 7).map((day, i) => {
        const info = getWeatherInfo(day.weatherCode);
        const date = new Date(day.date);
        const dayName = i === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" });
        const isSunny = SUNNY_CODES.includes(day.weatherCode);

        return (
          <div key={day.date} className={`forecast-day ${isSunny ? "sunny" : ""}`}>
            <span className="forecast-name">{dayName}</span>
            <span className="forecast-icon">{info.icon}</span>
            <span className="forecast-temps">
              <span className="temp-high">{Math.round(day.tempMax)}°</span>
              <span className="temp-low">{Math.round(day.tempMin)}°</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="loading-state">
      <div className="loading-sun">
        <div className="loading-rays">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="loading-ray" style={{ "--i": i } as React.CSSProperties}></div>
          ))}
        </div>
      </div>
      <p className="loading-text">Finding the sunshine...</p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="error-state">
      <div className="error-cloud">☁️</div>
      <h2>Oops!</h2>
      <p>{message}</p>
      <button onClick={onRetry} className="retry-button">
        Try Again
      </button>
    </div>
  );
}

function SunnyNowState({ weather }: { weather: WeatherData }) {
  return (
    <div className="sunny-now-state">
      <h1 className="sunny-title">It&apos;s Sunny Right Now!</h1>
      <p className="sunny-subtitle">Go outside and enjoy the beautiful weather</p>
      <CurrentWeather weather={weather} />
    </div>
  );
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<CountdownTime | null>(null);
  const [nextSunnyDate, setNextSunnyDate] = useState<string | null>(null);
  const [isCurrentlySunny, setIsCurrentlySunny] = useState(false);

  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    try {
      // Get location name using reverse geocoding
      const geoRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=14`
      );

      if (!geoRes.ok) throw new Error("Failed to fetch weather data");

      const data = await geoRes.json();

      // Try to get location name
      let locationName = "Your Location";
      try {
        const locationRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
        );
        if (locationRes.ok) {
          const locationData = await locationRes.json();
          locationName = locationData.address?.city ||
                        locationData.address?.town ||
                        locationData.address?.village ||
                        locationData.address?.county ||
                        "Your Location";
        }
      } catch {
        // Silently fail for location name
      }

      const weatherData: WeatherData = {
        current: {
          temperature: data.current.temperature_2m,
          weatherCode: data.current.weather_code,
          isDay: data.current.is_day === 1,
        },
        daily: data.daily.time.map((date: string, i: number) => ({
          date,
          weatherCode: data.daily.weather_code[i],
          tempMax: data.daily.temperature_2m_max[i],
          tempMin: data.daily.temperature_2m_min[i],
        })),
        location: locationName,
      };

      setWeather(weatherData);

      // Check if currently sunny
      const currentlySunny = SUNNY_CODES.includes(weatherData.current.weatherCode);
      setIsCurrentlySunny(currentlySunny);

      // Find next sunny day (skip today if already sunny)
      const startIndex = currentlySunny ? 1 : 0;
      const nextSunny = weatherData.daily.slice(startIndex).find(day =>
        SUNNY_CODES.includes(day.weatherCode)
      );

      if (nextSunny) {
        setNextSunnyDate(nextSunny.date);
      } else {
        setNextSunnyDate(null);
      }

      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch weather");
      setLoading(false);
    }
  }, []);

  const getLocation = useCallback(() => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        let message = "Unable to get your location";
        if (err.code === 1) message = "Please allow location access to see your weather";
        if (err.code === 2) message = "Location unavailable. Please try again.";
        if (err.code === 3) message = "Location request timed out. Please try again.";
        setError(message);
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, [fetchWeather]);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  // Countdown timer
  useEffect(() => {
    if (!nextSunnyDate) return;

    const calculateCountdown = () => {
      const target = new Date(nextSunnyDate);
      target.setHours(6, 0, 0, 0); // Assume sunrise at 6 AM
      const now = new Date();
      const diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdown({ days, hours, minutes, seconds });
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextSunnyDate]);

  return (
    <main className="app-container">
      <div className="background-gradient"></div>
      <div className="floating-clouds">
        <div className="cloud cloud-1">☁️</div>
        <div className="cloud cloud-2">☁️</div>
        <div className="cloud cloud-3">☁️</div>
      </div>

      <div className="content">
        <header className="app-header">
          <h1 className="app-title">Sunny Countdown</h1>
          <p className="app-tagline">Your daily dose of sunshine hope</p>
        </header>

        {loading && <LoadingState />}

        {error && <ErrorState message={error} onRetry={getLocation} />}

        {!loading && !error && weather && (
          <>
            <AnimatedSun isCurrentlySunny={isCurrentlySunny} />

            {isCurrentlySunny ? (
              <SunnyNowState weather={weather} />
            ) : (
              <>
                <CurrentWeather weather={weather} />
                {countdown && nextSunnyDate ? (
                  <CountdownDisplay time={countdown} targetDate={nextSunnyDate} />
                ) : (
                  <div className="no-sun-message">
                    <p>No sunny days in the 14-day forecast 😢</p>
                    <p className="sub">But don&apos;t lose hope!</p>
                  </div>
                )}
              </>
            )}

            <ForecastStrip daily={weather.daily} />
          </>
        )}
      </div>
    </main>
  );
}
