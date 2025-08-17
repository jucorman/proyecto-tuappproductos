const axios = require('axios');
const cheerio = require('cheerio');

async function scanLider(query) {
  const url = `https://www.lider.cl/supermercado/search?query=${encodeURIComponent(query)}`;
  const { data } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'es-ES,es;q=0.9',
      'Referer': 'https://www.lider.cl/',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Connection': 'keep-alive',
    }
  });
  const $ = cheerio.load(data);
  const products = [];
  $(".product-card").each((i, el) => {
    const name = $(el).find(".product-card__title").text().trim();
    const price = $(el).find(".product-card__price").text().replace(/[^\d,\.]/g, "").trim();
    const url = 'https://www.lider.cl' + $(el).find("a").attr("href");
    if (name && price && url) {
      products.push({ name, price, url });
    }
  });
  return products;
}

(async () => {
  const productos = await scanLider('leche');
  console.log(productos);
})();
