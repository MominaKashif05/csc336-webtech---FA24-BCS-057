const express = require('express');
const app = express();

const products = [
  { id: 1, name: 'Keyboard', price: 25 },
  { id: 2, name: 'Mouse', price: 15 },
  { id: 3, name: 'Monitor', price: 180 },
  { id: 4, name: 'Headphones', price: 40 },
  { id: 5, name: 'USB Cable', price: 8 }
];

app.get('/api/products', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json(products);
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});