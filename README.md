# TuAppProductos

Una aplicación web para buscar y comparar precios de productos de supermercados usando crowdsourcing. Los usuarios pueden:

- Buscar productos por código de barras
- Publicar ofertas con precios y ubicación
- Ver ofertas de otros usuarios
- Utilizar la cámara para escanear códigos de barras

## Tecnologías

### Frontend
- React 18+
- Tailwind CSS
- Vite
- Geolocation API
- Camera API

### Backend
- Node.js
- Express
- Open Food Facts API

## Instalación

### Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd proyecto-tuappproductos
```

### Backend
```bash
cd backend
npm install
node index.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Uso

1. Ejecuta el backend en el puerto 3001
2. Ejecuta el frontend en el puerto que asigne Vite
3. Abre tu navegador en la URL proporcionada por Vite
4. Busca productos por código de barras (ejemplo: 3017620422003)
5. Publica ofertas con tu ubicación
6. Explora ofertas de otros usuarios

## Funcionalidades

- **Búsqueda por código de barras**: Obtiene información del producto desde Open Food Facts
- **Cámara integrada**: Escanea códigos de barras directamente (simulado)
- **Geolocalización**: Obtiene la ubicación automáticamente
- **Publicación de ofertas**: Los usuarios pueden compartir precios encontrados
- **Vista de ofertas**: Lista todas las ofertas disponibles con detalles

## API Endpoints

- `GET /api/product/:barcode` - Obtiene información del producto
- `POST /api/offer` - Publica una nueva oferta
- `GET /api/offers` - Obtiene todas las ofertas

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request
