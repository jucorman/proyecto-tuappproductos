
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Endpoint para buscar producto por código de barras
app.get('/api/product/:barcode', async (req, res) => {
  const { barcode } = req.params;
  try {
    const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
    const { data } = await axios.get(url);
    if (data.status === 1) {
      const product = {
        name: data.product.product_name || '',
        image: data.product.image_url || '',
        brand: data.product.brands || '',
        categories: data.product.categories || '',
        barcode: data.product.code,
        nutriscore: data.product.nutriscore_grade || '',
        quantity: data.product.quantity || '',
        characteristics: {
          ingredients: data.product.ingredients_text || '',
          labels: data.product.labels_tags || [],
        }
      };
      res.json({ product });
    } else {
      res.status(404).json({ error: 'Producto no encontrado' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar Open Food Facts' });
  }
});

// Endpoint para publicar una oferta
// Ejemplo de body: { barcode, price, store, lat, lng, image, user }
const offers = [];
app.post('/api/offer', (req, res) => {
  const { barcode, price, store, lat, lng, image, user } = req.body;
  if (!barcode || !price || !store || !lat || !lng) {
    return res.status(400).json({ error: 'Faltan datos obligatorios' });
  }
  const offer = {
    barcode,
    price,
    store,
    lat,
    lng,
    image: image || '',
    user: user || 'anónimo',
    date: new Date().toISOString()
  };
  offers.push(offer);
  res.json({ offer });
});

// Endpoint para ver todas las ofertas publicadas
app.get('/api/offers', (req, res) => {
  res.json({ offers });
});

app.listen(PORT, () => {
  console.log(`Backend escuchando en puerto ${PORT}`);
});
