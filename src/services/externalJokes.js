const axios = require('axios');

const chuckClient = axios.create({
  baseURL: 'https://api.chucknorris.io',
  timeout: 5000
});

const dadClient = axios.create({
  baseURL: 'https://icanhazdadjoke.com',
  timeout: 5000,
  headers: {
    Accept: 'application/json',
    'User-Agent': 'api-node-test'
  }
});

const fetchChuckJoke = async () => {
  const response = await chuckClient.get('/jokes/random');
  const text = response.data && response.data.value;
  if (!text) {
    throw new Error('Invalid response from Chuck API');
  }
  return text;
};

const fetchDadJoke = async () => {
  const response = await dadClient.get('/');
  const text = response.data && response.data.joke;
  if (!text) {
    throw new Error('Invalid response from Dad API');
  }
  return text;
};

module.exports = {
  fetchChuckJoke,
  fetchDadJoke
};
