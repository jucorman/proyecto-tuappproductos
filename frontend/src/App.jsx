import React, { useState, useRef } from "react";

function App() {
  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [offer, setOffer] = useState({ price: "", store: "", user: "" });
  const [offers, setOffers] = useState([]);
  const videoRef = useRef(null);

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

  const searchProduct = async () => {
    if (!barcode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/product/${barcode}`);
      const data = await res.json();
      if (data.product) {
        setProduct(data.product);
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

  // Iniciar escáner (simulado)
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

  // Simular captura de código
  const captureBarcode = () => {
    const code = prompt("Ingresa el código de barras:");
    if (code) {
      setBarcode(code);
      searchProduct();
    }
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
          user: offer.user,
        }),
      });
      const data = await res.json();
      if (data.offer) {
        alert("Oferta publicada correctamente");
        setOffer({ price: "", store: "", user: "" });
      } else {
        alert("Error al publicar oferta");
      }
    } catch (err) {
      alert("Error al publicar oferta");
    }
    setLoading(false);
  };

  // Ver ofertas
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
      
      {/* Botones principales */}
      <div className="flex gap-4 mb-4">
        <button 
          onClick={() => setShowModal(true)} 
          className="bg-purple-500 text-white px-4 py-2 rounded"
        >
          📷 Escanear código
        </button>
        <button 
          onClick={getLocation} 
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          📍 Usar ubicación
        </button>
      </div>

      {/* Búsqueda manual */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          className="border p-2 rounded w-64"
          placeholder="Código de barras manual"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
        />
        <button 
          onClick={searchProduct}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Buscar
        </button>
      </div>

      {/* Modal del escáner */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Escanear código de barras</h2>
            
            {!scanning ? (
              <div className="text-center">
                <p className="mb-4">Inicia la cámara para escanear</p>
                <button 
                  onClick={startScanning}
                  className="bg-blue-500 text-white px-4 py-2 rounded mb-2"
                >
                  🎥 Iniciar cámara
                </button>
              </div>
            ) : (
              <div className="text-center">
                <video 
                  ref={videoRef} 
                  className="w-full h-48 bg-black mb-4 rounded"
                  playsInline
                />
                <div className="flex gap-2 justify-center">
                  <button 
                    onClick={captureBarcode}
                    className="bg-green-500 text-white px-4 py-2 rounded"
                  >
                    📱 Capturar
                  </button>
                  <button 
                    onClick={stopScanning}
                    className="bg-red-500 text-white px-4 py-2 rounded"
                  >
                    ⏹️ Detener
                  </button>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => {
                setShowModal(false);
                stopScanning();
              }}
              className="w-full mt-4 bg-gray-500 text-white px-4 py-2 rounded"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Mostrar ubicación */}
      {location && (
        <div className="mb-2 text-sm text-gray-700">
          📍 Ubicación: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </div>
      )}
      
      {loading && <div className="text-gray-500">Procesando...</div>}
      
      {/* Datos del producto */}
      {product && (
        <div className="bg-white p-4 rounded shadow w-full max-w-xl mb-4">
          <h2 className="text-lg font-bold mb-2">Producto encontrado</h2>
          {product.image && (
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-32 h-32 object-contain mb-2" 
            />
          )}
          <div><strong>Nombre:</strong> {product.name}</div>
          <div><strong>Marca:</strong> {product.brand}</div>
          <div><strong>Código:</strong> {product.barcode}</div>
          <div><strong>Categorías:</strong> {product.categories}</div>
          <div><strong>Nutri-Score:</strong> {product.nutriscore}</div>
        </div>
      )}

      {/* Formulario para publicar oferta */}
      {product && location && (
        <form onSubmit={publishOffer} className="bg-white p-4 rounded shadow w-full max-w-xl mb-4">
          <h2 className="text-lg font-bold mb-2">Publicar oferta</h2>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              className="border p-2 rounded"
              placeholder="Precio (ej: 2990)"
              value={offer.price}
              onChange={(e) => setOffer({ ...offer, price: e.target.value })}
              required
            />
            <input
              type="text"
              className="border p-2 rounded"
              placeholder="Supermercado (ej: Lider)"
              value={offer.store}
              onChange={(e) => setOffer({ ...offer, store: e.target.value })}
              required
            />
            <input
              type="text"
              className="border p-2 rounded"
              placeholder="Tu nombre (opcional)"
              value={offer.user}
              onChange={(e) => setOffer({ ...offer, user: e.target.value })}
            />
            <button type="submit" className="bg-purple-500 text-white px-4 py-2 rounded">
              📝 Publicar oferta
            </button>
          </div>
        </form>
      )}

      {/* Botón para ver ofertas */}
      <button 
        onClick={fetchOffers} 
        className="bg-yellow-500 text-white px-4 py-2 rounded mb-4"
      >
        👀 Ver todas las ofertas
      </button>

      {/* Lista de ofertas */}
      {offers.length > 0 && (
        <div className="w-full max-w-2xl">
          <h2 className="text-lg font-bold mb-2">Ofertas publicadas</h2>
          <div className="space-y-2">
            {offers.map((o, i) => (
              <div key={i} className="bg-white p-3 rounded shadow">
                <div><strong>Código:</strong> {o.barcode}</div>
                <div><strong>Precio:</strong> ${o.price}</div>
                <div><strong>Supermercado:</strong> {o.store}</div>
                <div><strong>Usuario:</strong> {o.user || 'Anónimo'}</div>
                <div><strong>Fecha:</strong> {new Date(o.date).toLocaleString()}</div>
                <div><strong>Ubicación:</strong> {o.lat.toFixed(4)}, {o.lng.toFixed(4)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
