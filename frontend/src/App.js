import React, { useState, useEffect } from "react";

function App() {
  // Estado para saber en qué pestaña está el usuario
  const [vista, setVista] = useState("inicio");
  
  // Estados para manejar los datos del backend
  const [servicios, setServicios] = useState([]);
  const [nuevaCita, setNuevaCita] = useState({ cliente: "", barbero: "", servicio: "", fecha: "" });

  // 1. Conexión con tu Backend (Detección de errores y rendimiento)
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/servicios/") // Cambia por tu URL de Python
      .then((res) => {
        if (!res.ok) throw new Error("Error en el servidor");
        return res.json();
      })
      .then((data) => setServicios(data))
      .catch((err) => console.error("Error cargando servicios:", err));
  }, []);

  // 2. Función para enviar la cita al backend
  const manejarEnvioCita = (e) => {
    e.preventDefault();
    
    // Validación simple en el Front-end (Rendimiento/Funcionalidad)
    if (!nuevaCita.cliente || !nuevaCita.fecha) {
      alert("Por favor, llena todos los campos necesarios.");
      return;
    }

    fetch("http://127.0.0.1:8000/api/citas/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevaCita),
    })
      .then((res) => {
        if (res.ok) {
          alert("¡Cita agendada con éxito en Kairo's Barber! 💈");
          setNuevaCita({ cliente: "", barbero: "", servicio: "", fecha: "" });
          setVista("inicio");
        } else {
          alert("Hubo un problema al agendar. Intenta de nuevo.");
        }
      });
  };

  // Estilos rápidos en línea con estética de barbería (Oscuro, elegante, limpio)
  const estilos = {
    app: { backgroundColor: "#121212", color: "#f5f5f5", minHeight: "100vh", fontFamily: "Arial, sans-serif" },
    navbar: { display: "flex", justifyContent: "space-between", padding: "20px", backgroundColor: "#1a1a1a", borderBottom: "2px solid #d4af37" },
    btn: { backgroundColor: "#d4af37", color: "#121212", border: "none", padding: "10px 15px", cursor: "pointer", fontWeight: "bold", borderRadius: "4px" },
    btnNav: { background: "none", color: "#f5f5f5", border: "none", cursor: "pointer", margin: "0 10px", fontSize: "16px" },
    contenedor: { maxWidth: "800px", margin: "0 auto", padding: "40px 20px" },
    tarjeta: { backgroundColor: "#1a1a1a", padding: "20px", borderRadius: "8px", border: "1px solid #333", marginBottom: "15px" },
    input: { width: "100%", padding: "10px", margin: "10px 0", borderRadius: "4px", border: "1px solid #333", backgroundColor: "#222", color: "#fff" }
  };

  return (
    <div style={estilos.app}>
      {/* BARRA DE NAVEGACIÓN */}
      <nav style={estilos.navbar}>
        <h2 style={{ color: "#d4af37", margin: 0 }}>Kairo's Barber 💈</h2>
        <div>
          <button style={estilos.btnNav} onClick={() => setVista("inicio")}>Inicio</button>
          <button style={estilos.btnNav} onClick={() => setVista("servicios")}>Servicios</button>
          <button style={estilos.btn} onClick={() => setVista("agendar")}>Agendar Cita</button>
        </div>
      </nav>

      <div style={estilos.contenedor}>
        {/* VISTA 1: INICIO */}
        {vista === "inicio" && (
          <div style={{ textAlign: "center" }}>
            <h1>Bienvenidos a Kairo's Barber</h1>
            <p style={{ color: "#aaa", fontSize: "18px" }}>El lugar donde el estilo y la tradición se encuentran. Agenda tu turno de manera rápida y eficiente.</p>
            <button style={{ ...estilos.btn, marginTop: "20px", padding: "15px 30px" }} onClick={() => setVista("agendar")}>Reserva tu Turno Ahora</button>
          </div>
        )}

        {/* VISTA 2: SERVICIOS */}
        {vista === "servicios" && (
          <div>
            <h2>Nuestros Servicios</h2>
            {servicios.length === 0 ? (
              // Datos de prueba por si tu backend no está corriendo en este momento
              <div>
                <div style={estilos.tarjeta}><h3>Corte de Cabello Clasico</h3><p>Precio: $20.00</p></div>
                <div style={estilos.tarjeta}><h3>Arreglo de Barba / Perfilado</h3><p>Precio: $15.00</p></div>
              </div>
            ) : (
              servicios.map((s) => (
                <div key={s.id} style={estilos.tarjeta}>
                  <h3>{s.nombre}</h3>
                  <p>{s.descripcion}</p>
                  <p style={{ color: "#d4af37", fontWeight: "bold" }}>Precio: ${s.precio}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* VISTA 3: AGENDAR */}
        {vista === "agendar" && (
          <div style={estilos.tarjeta}>
            <h2>Agendar tu Turno</h2>
            <form onSubmit={manejarEnvioCita}>
              <label>Nombre del Cliente:</label>
              <input 
                style={estilos.input} type="text" placeholder="Ej. Juan Pérez" required
                value={nuevaCita.cliente} onChange={(e) => setNuevaCita({...nuevaCita, cliente: e.target.value})}
              />

              <label>Selecciona Servicio:</label>
              <select 
                style={estilos.input} 
                value={nuevaCita.servicio} onChange={(e) => setNuevaCita({...nuevaCita, servicio: e.target.value})}
              >
                <option value="">-- Elige un servicio --</option>
                <option value="1">Corte de Cabello</option>
                <option value="2">Corte y Barba</option>
              </select>

              <label>Fecha y Hora:</label>
              <input 
                style={estilos.input} type="datetime-local" required
                value={nuevaCita.fecha} onChange={(e) => setNuevaCita({...nuevaCita, fecha: e.target.value})}
              />

              <button type="submit" style={{ ...estilos.btn, width: "100%", marginTop: "15px" }}>Confirmar Reserva</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;