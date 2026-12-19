const requestJson = require('./requestJson');

const forecast = (latitude, longitude, callback) => {
  const url = 'https://api.open-meteo.com/v1/forecast'
    + `?latitude=${latitude}&longitude=${longitude}`
    + '&current=temperature_2m,precipitation,weather_code,wind_speed_10m,uv_index'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min'
    + '&timezone=auto';

  requestJson(url, (error, response) => {
    if (error) {
      return callback('Unable to connect to weather service!', undefined);
    }
    if (!response || response.statusCode >= 400 || !response.body || response.body.error) {
      return callback('Unable to retrieve a forecast for this location.', undefined);
    }

    const current = response.body.current || {};
    const daily = response.body.daily || {};
    if (typeof current.temperature_2m !== 'number') {
      return callback('The weather service returned incomplete current conditions.', undefined);
    }

    const high = daily.temperature_2m_max && daily.temperature_2m_max[0];
    const low = daily.temperature_2m_min && daily.temperature_2m_min[0];

    callback(undefined, {
      currently: {
        icon: String(current.weather_code == null ? '' : current.weather_code),
        summary: weatherSummary(current.weather_code),
        temperature: current.temperature_2m,
        uvIndex: current.uv_index,
        windSpeed: current.wind_speed_10m,
        precipitation: current.precipitation,
      },
      daily: {
        summary: typeof high === 'number' && typeof low === 'number'
          ? `High ${Math.round(high)}° / Low ${Math.round(low)}°`
          : 'Forecast unavailable',
      },
    });
  });
};

const weatherSummary = (code) => {
  const summaries = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Rime fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Heavy drizzle',
    56: 'Freezing drizzle',
    57: 'Heavy freezing drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Heavy freezing rain',
    71: 'Light snow',
    73: 'Snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Rain showers',
    81: 'Rain showers',
    82: 'Heavy rain showers',
    85: 'Snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Heavy thunderstorm with hail',
  };
  return summaries[code] || 'Current conditions';
};

module.exports = forecast;
