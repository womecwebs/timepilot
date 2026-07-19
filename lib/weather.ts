export interface WeatherSnapshot {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  isDay: boolean;
  observedAt: string;
  daily: Array<{ date: string; min: number; max: number; precipitationChance: number; weatherCode: number }>;
}

export function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if ([1, 2].includes(code)) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 85 && code <= 86) return 'Snow showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed conditions';
}

export async function fetchWeather(latitude: number, longitude: number, timezone: string): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: String(latitude), longitude: String(longitude), timezone,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '7',
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    next: { revalidate: 900 },
  });
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
  const data = await response.json();
  return {
    temperature: data.current.temperature_2m,
    apparentTemperature: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    precipitation: data.current.precipitation,
    windSpeed: data.current.wind_speed_10m,
    windDirection: data.current.wind_direction_10m,
    weatherCode: data.current.weather_code,
    isDay: data.current.is_day === 1,
    observedAt: data.current.time,
    daily: data.daily.time.map((date: string, index: number) => ({
      date, min: data.daily.temperature_2m_min[index], max: data.daily.temperature_2m_max[index],
      precipitationChance: data.daily.precipitation_probability_max[index],
      weatherCode: data.daily.weather_code[index],
    })),
  };
}
