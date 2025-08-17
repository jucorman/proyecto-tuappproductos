const axios = require('axios');

async function buscarProducto(nombre) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(nombre)}&search_simple=1&action=process&json=1`;
  const { data } = await axios.get(url);
  if (data.products && data.products.length > 0) {
    data.products.slice(0, 5).forEach((p, i) => {
      console.log(`Producto ${i + 1}:`);
      console.log(`Nombre: ${p.product_name}`);
      console.log(`Marca: ${p.brands}`);
      console.log(`Categoría: ${p.categories}`);
      console.log(`Países: ${p.countries_tags}`);
      console.log(`Nutri-Score: ${p.nutriscore_grade}`);
      console.log('---');
    });
  } else {
    console.log('No se encontraron productos.');
  }
}

buscarProducto('leche');
