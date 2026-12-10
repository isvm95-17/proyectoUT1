import "./TarjetaProducto.css";

function TarjetaProducto({ producto, onEliminar, onCambiarDisponibilidad }) {
  // Lógica interna: comprobar stock real, disponibilidad efectiva y formato de precio
  const hayStock = producto.stock > 0;
  const estaDisponible = Boolean(producto.disponible) && hayStock;
  const precioFormateado = `${Number(producto.precio).toFixed(2)} €`;

  return (
    <article className={`tarjeta-producto ${estaDisponible ? "disponible" : "no-disponible"}`}>
      <div className="tarjeta-cabecera">
        <h3 className="tarjeta-titulo">{producto.nombre}</h3>
        <span className="tarjeta-precio">{precioFormateado}</span>
      </div>

      {/* Renderizado condicional: muestra la descripción o un aviso si está vacía */}
      {producto.descripcion ? (
        <p className="tarjeta-descripcion">{producto.descripcion}</p>
      ) : (
        <p className="tarjeta-descripcion vacia">Sin descripción</p>
      )}

      <div className="tarjeta-meta">
        <span>Stock: <strong>{producto.stock}</strong> uds.</span>
        <span className={`estado-badge ${estaDisponible ? "ok" : "sin-stock"}`}>
          {estaDisponible ? "Disponible" : hayStock ? "No disponible" : "Agotado"}
        </span>
      </div>

      <div className="tarjeta-acciones">
        <button
          type="button"
          className="btn-secundario"
          onClick={() => onCambiarDisponibilidad(producto)}
        >
          {producto.disponible ? "Marcar no disponible" : "Marcar disponible"}
        </button>

        <button
          type="button"
          className="btn-peligro"
          onClick={() => onEliminar(producto.id)}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

export default TarjetaProducto;