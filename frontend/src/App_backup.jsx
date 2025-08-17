
import React, { useState, useRef, useEffect } from "react";

function App() {
  const [barcode, setBarcode] = useState("");
  const [product, setP  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4">
      <h1 className="text-2xl font-bold mb-4">Publica y Busca Ofertas de Productos</h1>
      
      {/* Botones principales */}
      <div className="flex gap-4 mb-4">
        <button 
          onClick={() => setShowModal(true)} 
          className="bg-purple-500 text-white px-4 py-2 rounded"
        >
          📷 Escanear código
        </button>
        <button 
          type="button" 
          onClick={getLocation} 
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          📍 Usar ubicación
        </button>
      </div>

      {/* Formulario de búsqueda manual */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          className="border p-2 rounded w-64"
          placeholder="Código de barras manual"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Buscar
        </button>
      </form>(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [offer, setOffer] = useState({ price: "", store: "", image: "", user: "" });
  const [offers, setOffers] = useState([]);
  const [offerSuccess, setOfferSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Obtener ubicación del usuario
  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          alert("No se pudo obtener la ubicación");
        }
      );
    } else {
      alert("Geolocalización no soportada");
    }
  };

  // Buscar producto por código de barras
  const searchProduct = async (code = barcode) => {
    if (!code) return;
    setLoading(true);
    setProduct(null);
    try {
      const res = await fetch(`/api/product/${code}`);
      const data = await res.json();
      if (data.product) {
        setProduct(data.product);
        setBarcode(code);
        setShowModal(false);
        stopScanning();
      } else {
        alert("Producto no encontrado");
      }
    } catch (err) {
      alert("Error al buscar producto");
    }
    setLoading(false);
  };

  // Iniciar escáner de cámara
  const startScanning = async () => {
    setScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      alert("No se pudo acceder a la cámara");
      setScanning(false);
    }
  };

  // Detener escáner
  const stopScanning = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  // Simular detección de código de barras (aquí podrías integrar una librería como QuaggaJS)
  const captureBarcode = () => {
    // Por ahora, simula la captura - en producción usarías una librería de lectura de códigos
    const simulatedCode = prompt("Código detectado (simulado). Ingresa manualmente:");
    if (simulatedCode) {
      searchProduct(simulatedCode);
    }
  };

  // Manejar envío del formulario
  const handleSubmit = (e) => {
    e.preventDefault();
    searchProduct();
  };

  // Publicar oferta
  const publishOffer = async (e) => {
    e.preventDefault();
    if (!product || !location) {
      alert("Debes buscar un producto y obtener la ubicación");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barcode: product.barcode,
          price: offer.price,
          store: offer.store,
          lat: location.lat,
          lng: location.lng,
          image: offer.image,
          user: offer.user,
        }),
      });
      const data = await res.json();
      if (data.offer) {
        setOfferSuccess("Oferta publicada correctamente");
        setOffer({ price: "", store: "", image: "", user: "" });
      } else {
        alert("Error al publicar oferta");
      }
    } catch (err) {
      alert("Error al publicar oferta");
    }
    setLoading(false);
  };

  // Ver todas las ofertas
  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/offers");
      const data = await res.json();
      setOffers(data.offers || []);
    } catch (err) {
      alert("Error al obtener ofertas");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4">
      <h1 className="text-2xl font-bold mb-4">Publica y Busca Ofertas de Productos</h1>
      <form onSubmit={searchProduct} className="flex gap-2 mb-4">
        <input
          type="text"
          className="border p-2 rounded w-64"
          placeholder="Código de barras"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Buscar producto
        </button>
        <button type="button" onClick={getLocation} className="bg-green-500 text-white px-4 py-2 rounded">
          Usar ubicación
        </button>
      </form>
      {location && (
        <div className="mb-2 text-sm text-gray-700">
          Ubicación: {location.lat}, {location.lng}
        </div>
      )}
      {loading && <div className="text-gray-500">Procesando...</div>}
      {product && (
        <div className="bg-white p-4 rounded shadow w-full max-w-xl mb-4">
          <h2 className="text-lg font-bold mb-2">Datos del producto</h2>
          {product.image && <img src={product.image} alt={product.name} className="w-32 h-32 object-contain mb-2" />}
          <div><strong>Nombre:</strong> {product.name}</div>
          <div><strong>Marca:</strong> {product.brand}</div>
          <div><strong>Categorías:</strong> {product.categories}</div>
          <div><strong>Código de barras:</strong> {product.barcode}</div>
          <div><strong>Nutri-Score:</strong> {product.nutriscore}</div>
          <div><strong>Cantidad:</strong> {product.quantity}</div>
          <div><strong>Ingredientes:</strong> {product.characteristics.ingredients}</div>
        </div>
      )}
      {product && location && (
        <form onSubmit={publishOffer} className="bg-white p-4 rounded shadow w-full max-w-xl mb-4 flex flex-col gap-2">
          <h2 className="text-lg font-bold mb-2">Publicar oferta</h2>
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="Precio"
            value={offer.price}
            onChange={(e) => setOffer({ ...offer, price: e.target.value })}
            required
          />
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="Supermercado"
            value={offer.store}
            onChange={(e) => setOffer({ ...offer, store: e.target.value })}
            required
          />
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="URL de imagen (opcional)"
            value={offer.image}
            onChange={(e) => setOffer({ ...offer, image: e.target.value })}
          />
          <input
            type="text"
            className="border p-2 rounded"
            placeholder="Tu nombre (opcional)"
            value={offer.user}
            onChange={(e) => setOffer({ ...offer, user: e.target.value })}
          />
          <button type="submit" className="bg-purple-500 text-white px-4 py-2 rounded">
            Publicar oferta
          </button>
          {offerSuccess && <div className="text-green-600 mt-2">{offerSuccess}</div>}
        </form>
      )}
      <button onClick={fetchOffers} className="bg-yellow-500 text-white px-4 py-2 rounded mb-4">
        Ver todas las ofertas publicadas
      </button>
      {offers.length > 0 && (
        <div className="w-full max-w-2xl">
          <h2 className="text-lg font-bold mb-2">Ofertas publicadas</h2>
          <table className="w-full border mt-2 bg-white">
            <thead>
              <tr>
                <th className="border p-2">Producto (código)</th>
                <th className="border p-2">Precio</th>
                <th className="border p-2">Supermercado</th>
                <th className="border p-2">Usuario</th>
                <th className="border p-2">Fecha</th>
                <th className="border p-2">Ubicación</th>
                <th className="border p-2">Imagen</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o, i) => (
                <tr key={i}>
                  <td className="border p-2">{o.barcode}</td>
                  <td className="border p-2">${o.price}</td>
                  <td className="border p-2">{o.store}</td>
                  <td className="border p-2">{o.user}</td>
                  <td className="border p-2">{new Date(o.date).toLocaleString()}</td>
                  <td className="border p-2">{o.lat}, {o.lng}</td>
                  <td className="border p-2">{o.image && <img src={o.image} alt="img" className="w-16 h-16 object-contain" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
