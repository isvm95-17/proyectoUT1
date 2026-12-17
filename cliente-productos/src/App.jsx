import { useEffect, useState } from "react";
import TarjetaProducto from "./componentes/TarjetaProducto.jsx";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/productos/";
const CLAVE_TOKEN = "token_sesion";

function App() {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("0");
  const [disponible, setDisponible] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  // Gestión de sesión con localStorage + estado React
  const [tokenInput, setTokenInput] = useState("");
  const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN) || "");

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const estaAutenticado = Boolean(token);

  const obtenerCabeceras = (conJson = true) => {
    const headers = {};
    if (conJson) {
      headers["Content-Type"] = "application/json";
    }
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  const handleIniciarSesion = (e) => {
    e.preventDefault();
    const limpio = tokenInput.trim();
    if (!limpio) return;
    localStorage.setItem(CLAVE_TOKEN, limpio);
    setToken(limpio);
    setTokenInput("");
    setError("");
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem(CLAVE_TOKEN);
    setToken("");
  };

  // GET: listar productos desde Django (acepta array directo o { productos: [...] })
  const cargarProductos = async () => {
    setCargando(true);
    setError("");
    try {
      const resp = await fetch(API_URL, {
        headers: obtenerCabeceras(false),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Error al cargar los productos");
      }
      setProductos(Array.isArray(data) ? data : data.productos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  // POST: crear un producto nuevo (requiere sesión activa)
  const handleCrearProducto = async (e) => {
    e.preventDefault();
    if (!estaAutenticado) {
      setError("Debes iniciar sesión con un token para crear productos.");
      return;
    }
    setError("");
    try {
      const resp = await fetch(API_URL, {
        method: "POST",
        headers: obtenerCabeceras(true),
        body: JSON.stringify({
          nombre,
          descripcion,
          precio: Number(precio),
          stock: Number(stock),
          disponible,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "No se pudo crear el producto");
      }
      await cargarProductos();
      setNombre("");
      setDescripcion("");
      setPrecio("");
      setStock("0");
      setDisponible(true);
    } catch (err) {
      setError(err.message);
    }
  };

  // PATCH: cambiar disponibilidad en Django y actualizar la lista (requiere sesión activa)
  const handleCambiarDisponibilidad = async (producto) => {
    if (!estaAutenticado) {
      setError("Debes iniciar sesión con un token para modificar productos.");
      return;
    }
    setError("");
    try {
      const resp = await fetch(`${API_URL}${producto.id}/`, {
        method: "PATCH",
        headers: obtenerCabeceras(true),
        body: JSON.stringify({ disponible: !producto.disponible }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "No se pudo actualizar el producto");
      }
      setProductos((prev) =>
        prev.map((item) =>
          item.id === producto.id ? { ...item, disponible: !item.disponible } : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE: eliminar un producto en Django y quitarlo de la lista (requiere sesión activa)
  const handleEliminar = async (id) => {
    if (!estaAutenticado) {
      setError("Debes iniciar sesión con un token para eliminar productos.");
      return;
    }
    setError("");
    try {
      const resp = await fetch(`${API_URL}${id}/`, {
        method: "DELETE",
        headers: obtenerCabeceras(false),
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo eliminar el producto");
      }
      setProductos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  // Evento onKeyUp: limpia la búsqueda si pulsas Escape
  const handleKeyUpBusqueda = (e) => {
    if (e.key === "Escape") {
      setBusqueda("");
    }
  };

  // Filtra los productos según el texto escrito en el buscador
  const productosFiltrados = productos.filter((prod) =>
    prod.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  return (
    <main style={{ maxWidth: "820px", margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Gestión de productos (React + Django)</h1>

      {/* Bloque de gestión de sesión */}
      <section
        style={{
          marginBottom: "1.5rem",
          padding: "0.75rem",
          border: "1px solid #d1d5db",
          borderRadius: "6px",
        }}
      >
        {!estaAutenticado ? (
          <form onSubmit={handleIniciarSesion} style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              placeholder="Introduce token (ej. token-dam-2026)"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              required
            />
            <button type="submit">Iniciar sesión</button>
          </form>
        ) : (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span>
              Sesión activa (<code>{token}</code>)
            </span>
            <button type="button" onClick={handleCerrarSesion}>
              Cerrar sesión
            </button>
          </div>
        )}
      </section>

      {!estaAutenticado && (
        <p style={{ color: "#b45309", marginBottom: "1rem" }}>
          Modo solo lectura: inicia sesión con un token para crear, modificar o eliminar productos.
        </p>
      )}

      <form
        onSubmit={handleCrearProducto}
        style={{ display: "grid", gap: "0.6rem", marginBottom: "1.5rem" }}
      >
        <input
          type="text"
          placeholder="Nombre del producto"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          disabled={!estaAutenticado}
          required
        />
        <input
          type="text"
          placeholder="Descripción (opcional)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          disabled={!estaAutenticado}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Precio (ej. 29.99)"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          disabled={!estaAutenticado}
          required
        />
        <input
          type="number"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          disabled={!estaAutenticado}
          required
        />
        <label>
          <input
            type="checkbox"
            checked={disponible}
            onChange={(e) => setDisponible(e.target.checked)}
            disabled={!estaAutenticado}
          />{" "}
          Disponible
        </label>
        <button type="submit" disabled={!estaAutenticado}>
          {estaAutenticado ? "Crear producto (POST)" : "Inicia sesión para crear"}
        </button>
      </form>

      {/* Buscador con onChange, onKeyUp y botón Limpiar con onClick */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Buscar por nombre (Esc para limpiar)..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyUp={handleKeyUpBusqueda}
        />
        <button type="button" onClick={() => setBusqueda("")}>
          Limpiar
        </button>
      </div>

      {error && <p style={{ color: "#dc2626" }}>Error: {error}</p>}

      {cargando ? (
        <p>Cargando productos desde la API...</p>
      ) : productosFiltrados.length === 0 ? (
        <p>No hay productos que coincidan con la búsqueda.</p>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {productosFiltrados.map((producto) => (
          <TarjetaProducto
             key={producto.id}
             producto={producto}
            deshabilitado={!estaAutenticado}
            onCambiarDisponibilidad={handleCambiarDisponibilidad}
             onEliminar={handleEliminar}
          />
          ))}
        </div>
      )}
    </main>
  );
}

export default App;