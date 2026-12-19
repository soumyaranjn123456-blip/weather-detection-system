const request = require('request');

const requestJson = (url, callback, attempt = 0) => {
  request({ url, json: true, timeout: 10000 }, (error, response) => {
    const shouldRetry = error || !response || response.statusCode >= 500;
    if (shouldRetry && attempt === 0) {
      return setTimeout(() => requestJson(url, callback, attempt + 1), 300);
    }

    callback(error, response);
  });
};

module.exports = requestJson;
