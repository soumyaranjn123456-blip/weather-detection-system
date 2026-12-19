const requestJson = require('./requestJson');

const reverseGeocode = (latitude, longitude, callback) => {
  const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
    + `?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;

  requestJson(url, (error, response) => {
    if (error) {
      return callback('Unable to connect to location services!', undefined);
    }
    if (!response || response.statusCode >= 400 || !response.body) {
      return callback('Unable to find location.', undefined);
    }

    const body = response.body;
    callback(undefined, {
      city: body.city || body.locality || body.principalSubdivision || '',
      county: body.principalSubdivision || body.locality || '',
      country: body.countryName || '',
    });
  });
};

const searchCities = (query, callback) => {
  const url = 'https://geocoding-api.open-meteo.com/v1/search'
    + `?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;

  requestJson(url, (error, response) => {
    if (error) {
      return callback('Unable to connect to location services!', undefined);
    }
    if (!response || response.statusCode >= 400 || !response.body) {
      return callback('Unable to search for cities.', undefined);
    }

    const results = response.body.results || [];
    callback(undefined, results.map((city) => ({
      name: city.name,
      admin1: city.admin1 || '',
      country: city.country || '',
      latitude: city.latitude,
      longitude: city.longitude,
    })));
  });
};

module.exports = { reverseGeocode, searchCities };
