const express = require('express');
const bodyParser = require('body-parser');

const { reverseGeocode, searchCities } = require('./utils/geocode');
const forecast = require('./utils/forecast');

const app = express();

app.use(bodyParser.json());

app.get('/cities', (req, res) => {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (query.length < 2) {
    return res.status(400).json({ error: 'Enter at least two characters to search for a city.' });
  }

  searchCities(query, (error, cities) => {
    if (error) {
      return res.status(502).json({ error });
    }
    res.json({ cities });
  });
});

app.post('/weather', (req, res) => {
  const { latitude, longitude, location: requestedLocation } = req.body;

  if (typeof latitude !== 'number' || !Number.isFinite(latitude)
    || latitude < -90 || latitude > 90
    || typeof longitude !== 'number' || !Number.isFinite(longitude)
    || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  }

  const hasRequestedLocation = requestedLocation
    && typeof requestedLocation.city === 'string'
    && requestedLocation.city.trim();
  const getLocation = (callback) => {
    if (hasRequestedLocation) {
      return callback({
        city: requestedLocation.city.trim(),
        county: typeof requestedLocation.county === 'string' ? requestedLocation.county : '',
        country: typeof requestedLocation.country === 'string' ? requestedLocation.country : '',
      });
    }

    reverseGeocode(latitude, longitude, (error, location) => {
      callback(error ? { city: '', county: '', country: '' } : location);
    });
  };

  forecast(latitude, longitude, (error, forecastData) => {
    if (error) {
      return res.status(502).json({ error });
    }

    getLocation((location) => {
      res.json({
        forecastData,
        location,
        coordinates: { latitude, longitude },
      });
    });
  });
});

app.listen(5000, () => console.log('Server is up on port 5000.'));
