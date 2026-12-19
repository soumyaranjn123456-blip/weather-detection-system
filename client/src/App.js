import React, { Component } from 'react';
import axios from 'axios';

import WeatherCard from './components/WeatherCard/WeatherCard';

const FALLBACK_LOCATION = {
  latitude: 20.2961,
  longitude: 85.8245,
};

const BHUBANESWAR = {
  city: 'Bhubaneswar',
  county: 'Odisha',
  country: 'India',
};

class App extends Component {
  state = {
    forecastData: {},
    location: {},
    isLoading: false,
    locationSource: '',
    searchTerm: '',
    cityResults: [],
    searchMessage: '',
    error: '',
  }

  componentDidMount() {
    this.detectLocation();
  }

  detectLocation = () => {
    if (!navigator.geolocation) {
      this.loadFallback();
      return;
    }

    this.setState({ isLoading: true, error: '' });
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        this.loadWeather({ latitude, longitude }, undefined, 'Your current location');
      },
      () => this.loadFallback(),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }

  loadFallback = () => {
    this.loadWeather(FALLBACK_LOCATION, BHUBANESWAR, 'Fallback location');
  }

  loadWeather = async (coordinates, location, locationSource) => {
    this.setState({
      forecastData: {},
      location: {},
      locationSource: '',
      isLoading: true,
      error: '',
    });
    try {
      const { data } = await axios.post('/weather', {
        ...coordinates,
        location,
      });
      this.setState({
        forecastData: data.forecastData,
        location: data.location,
        locationSource,
        isLoading: false,
      });
    } catch (error) {
      const message = error.response && error.response.data && error.response.data.error;
      this.setState({
        isLoading: false,
        error: message || 'Could not load live weather. Please try again.',
      });
    }
  }

  handleSearchChange = (event) => {
    this.setState({ searchTerm: event.target.value, searchMessage: '', error: '' });
  }

  searchCities = async (event) => {
    event.preventDefault();
    const query = this.state.searchTerm.trim();
    if (query.length < 2) {
      this.setState({ searchMessage: 'Enter at least two characters to search.' });
      return;
    }

    this.setState({ cityResults: [], searchMessage: 'Searching...' });
    try {
      const { data } = await axios.get('/cities', { params: { q: query } });
      this.setState({
        cityResults: data.cities,
        searchMessage: data.cities.length ? '' : 'No matching cities found.',
      });
    } catch (error) {
      const message = error.response && error.response.data && error.response.data.error;
      this.setState({
        cityResults: [],
        searchMessage: message || 'Could not search for cities. Please try again.',
      });
    }
  }

  selectCity = (city) => {
    const place = {
      city: city.name,
      county: city.admin1,
      country: city.country,
    };
    this.setState({ cityResults: [], searchMessage: '' });
    this.loadWeather({
      latitude: city.latitude,
      longitude: city.longitude,
    }, place, 'Selected city');
  }

  render() {
    const {
      forecastData,
      location,
      isLoading,
      locationSource,
      searchTerm,
      cityResults,
      searchMessage,
      error,
    } = this.state;

    return (
      <main className="weather-app">
        <header className="app-header">
          <p className="eyebrow">LIVE WEATHER</p>
          <h1>Weather near you</h1>
          <p className="subtitle">Current conditions, wherever you are.</p>
        </header>

        <form className="city-search" onSubmit={this.searchCities}>
          <label htmlFor="city-search-input">Search for a city</label>
          <div className="search-controls">
            <input
              id="city-search-input"
              type="search"
              value={searchTerm}
              onChange={this.handleSearchChange}
              placeholder="Try Bhubaneswar or London"
            />
            <button type="submit">Search</button>
            <button className="location-button" type="button" onClick={this.detectLocation}>
              Use my location
            </button>
          </div>
          {searchMessage && <p className="search-message" role="status">{searchMessage}</p>}
          {cityResults.length > 0 && (
            <ul className="city-results" aria-label="City search results">
              {cityResults.map((city) => (
                <li key={`${city.name}-${city.admin1}-${city.country}-${city.latitude}`}>
                  <button type="button" onClick={() => this.selectCity(city)}>
                    <span>{city.name}</span>
                    <small>{[city.admin1, city.country].filter(Boolean).join(', ')}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}
        {locationSource && (
          <p className="location-source" role="status">
            {locationSource === 'Fallback location'
              ? 'Showing Bhubaneswar weather because location access is unavailable.'
              : locationSource === 'Selected city'
                ? 'Showing weather for your selected city.'
                : 'Showing weather for your current location.'}
          </p>
        )}

        <WeatherCard
          forecastData={forecastData}
          location={location}
          isLoading={isLoading}
        />
      </main>
    );
  }
}

export default App;
