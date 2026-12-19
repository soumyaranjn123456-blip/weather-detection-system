import React from 'react';
import PropTypes from 'prop-types';
import Loader from 'react-loader-spinner';

import './WeatherCard.css';
import locationPin from '../../images/location-pin.png';

const WeatherCard = ({ forecastData, location, isLoading }) => {
  const current = forecastData.currently || {};
  const daily = forecastData.daily || {};
  const place = [location.city, location.county, location.country].filter(Boolean).join(', ');
  const temperature = Number.isFinite(current.temperature)
    ? `${Math.round(current.temperature)}°C`
    : '—';
  const wind = Number.isFinite(current.windSpeed)
    ? `${current.windSpeed.toFixed(1)} km/h`
    : '—';
  const precipitation = Number.isFinite(current.precipitation)
    ? `${current.precipitation.toFixed(1)} mm`
    : '—';
  const uvIndex = Number.isFinite(current.uvIndex)
    ? current.uvIndex.toFixed(1)
    : '—';

  return (
    <section className="card" aria-live="polite">
      {isLoading ? (
        <div className="loading-state">
          <Loader type="ThreeDots" color="#168b91" height="48" width="72" />
          <p>Loading live weather...</p>
        </div>
      ) : (
        <div className="weather-content">
          <p className="card-label">CURRENT CONDITIONS</p>
          <h2 className="location-name">
            <img src={locationPin} width="16" height="16" alt="" />
            {place || 'Location unavailable'}
          </h2>
          <p className="weather-summary">{current.summary || 'Weather data unavailable'}</p>
          <p className="temperature">{temperature}</p>
          <div className="weather-details">
            <div>
              <span className="detail-label">Wind</span>
              <strong>{wind}</strong>
            </div>
            <div>
              <span className="detail-label">Precipitation</span>
              <strong>{precipitation}</strong>
            </div>
            <div>
              <span className="detail-label">UV index</span>
              <strong>{uvIndex}</strong>
            </div>
          </div>
          <div className="daily-summary">
            <span className="detail-label">Today</span>
            <strong>{daily.summary || 'Forecast unavailable'}</strong>
          </div>
        </div>
      )}
    </section>
  );
};

WeatherCard.defaultProps = {
  forecastData: {},
  location: {},
  isLoading: false,
};

WeatherCard.propTypes = {
  forecastData: PropTypes.shape({
    currently: PropTypes.shape({
      temperature: PropTypes.number,
      summary: PropTypes.string,
      windSpeed: PropTypes.number,
      precipitation: PropTypes.number,
      uvIndex: PropTypes.number,
    }),
    daily: PropTypes.shape({
      summary: PropTypes.string,
    }),
  }),
  location: PropTypes.shape({
    city: PropTypes.string,
    county: PropTypes.string,
    country: PropTypes.string,
  }),
  isLoading: PropTypes.bool,
};

export default WeatherCard;
