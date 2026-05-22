from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Kairo's Barber API",
    version="1.0"
)

#  CORS para conectar React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#  Base de datos simulada
citas = []

usuarios = [
    {"id": 1, "nombre": "Admin", "rol": "admin"}
]

#  Ruta principal
@app.get("/")
def inicio():
    return {"mensaje": "API funcionando correctamente"}

#  Obtener citas
@app.get("/citas")
def obtener_citas():
    return citas

#  Crear cita
@app.post("/citas")
def crear_cita(cita: dict):
    citas.append(cita)
    return {
        "mensaje": "Cita creada correctamente",
        "cita": cita
    }

#  Obtener usuarios
@app.get("/usuarios")
def obtener_usuarios():
    return usuarios

#  Login simple
@app.post("/login")
def login(data: dict):
    return {
        "mensaje": "Login exitoso",
        "usuario": data
    }