from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import sqlite3
from typing import List

app = FastAPI(
    title="Kairo's Barber API",
    version="1.0"
)

# CORS para conectar con el frontend de React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- CONFIGURACIÓN DE BASE DE DATOS (SQLite) ---
DB_NAME = "kairos_barber.db"

def init_db():
    """Crea las tablas si no existen al arrancar el servidor"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS citas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cliente TEXT NOT NULL,
            servicio TEXT NOT NULL,
            fecha TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# Inicializar la base de datos
init_db()


# --- MODELOS DE VALIDACIÓN (Pydantic para control de errores) ---
class CitaEsquema(BaseModel):
    cliente: str = Field(..., min_length=2, description="Nombre del cliente")
    servicio: str = Field(..., description="Servicio solicitado")
    fecha: str = Field(..., description="Fecha y hora de la cita")


# --- RUTAS / ENDPOINTS ---

@app.get("/")
def inicio():
    return {"mensaje": "API de Kairo's Barber funcionando correctamente"}

# 1. Obtener todas las citas desde la DB
@app.get("/citas", response_model=List[dict])
def obtener_citas():
    try:
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row  # Permite devolver los datos como diccionarios
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM citas")
        filas = cursor.fetchall()
        conn.close()
        
        # Convertir filas de la DB a una lista de diccionarios
        return [dict(fila) for fila in filas]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al leer la base de datos: {str(e)}"
        )

# 2. Crear una cita con validación y manejo de errores
@app.post("/citas", status_code=status.HTTP_201_CREATED)
def crear_cita(cita: CitaEsquema):
    # Detección de errores: validar que no envíen campos vacíos o con puros espacios
    if not cita.cliente.strip() or not cita.servicio.strip() or not cita.fecha.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Todos los campos son obligatorios y no pueden estar vacíos."
        )
        
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO citas (cliente, servicio, fecha) VALUES (?, ?, ?)",
            (cita.cliente, cita.servicio, cita.fecha)
        )
        conn.commit()
        cita_id = cursor.lastrow_id
        conn.close()
        
        return {
            "mensaje": "Cita creada correctamente en la base de datos",
            "id": cita_id,
            "cita": cita.dict()
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error crítico al guardar la cita: {str(e)}"
        )

# 3. Login simple estático (Para cumplir con la estructura)
@app.post("/login")
def login(data: dict):
    if not data.get("usuario") or not data.get("password"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Faltan credenciales"
        )
    return {
        "mensaje": "Login exitoso",
        "usuario": data.get("usuario")
    }