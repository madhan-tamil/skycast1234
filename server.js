const axios = require('axios');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Function to fetch weather data
async function fetchWeatherData(city) {
  const apiKey = 'f4906f865b631341d0f3fbf49114de36'; // Replace with your own OpenWeatherMap API key
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;

  try {
    const response = await axios.get(apiUrl);
    const weatherData = response.data;
    return {
      city: weatherData.name,
      temperature: (weatherData.main.temp - 273.15).toFixed(2) + '°C',
      description: weatherData.weather[0].description
    };
  } catch (error) {
    console.error('Weather API error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
    return { error: error.response?.data?.message || 'Failed to fetch weather data' };
  }
}

// Create the server
const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && parsedUrl.pathname === '/') {
    // Serve index.html
    const filePath = path.join(__dirname, 'index.html');
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error: Could not load index.html');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  } else if (req.method === 'GET' && parsedUrl.pathname === '/weather') {
    // Handle weather info request with query parameter ?location=CityName
    const location = parsedUrl.searchParams.get('location');
    if (location) {
      fetchWeatherData(location)
        .then(weatherData => {
          if (weatherData.error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(weatherData));
          } else {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(weatherData));
          }
        })
        .catch(error => {
          console.error('Server error:', error.message);
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Internal Server Error' }));
        });
    } else {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Location parameter missing' }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Listen on port 3000
const port = 3000;
server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});