from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

app = FastAPI(title="API Galería Cloud Segura")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ImagenCreate(BaseModel):
    titulo: str
    categoria: str
    descripcion: str
    url: str
    responsable: Optional[str] = "Emilio Poveda"


imagenes_db = [
    {
        "id": 1,
        "titulo": "Topología de Red AWS",
        "categoria": "Infraestructura",
        "descripcion": "Diagrama correspondiente al diseño de la nube AWS con subredes públicas y privadas, gateways y balanceadores de carga.",
        "url": "https://galeria-cloud-imagenes-2026.s3.us-east-1.amazonaws.com/infraestructura/Topologia.jpg",
        "responsable": "Emilio Poveda",
        "fecha": "2026-12-08 10:30",
    },
    {
        "id": 2,
        "titulo": "Backup Servidor Core",
        "categoria": "Backups",
        "descripcion": "Esquema de respaldos automáticos diarios y políticas de retención en almacenamiento de objetos.",
        "url": "https://galeria-cloud-imagenes-2026.s3.us-east-1.amazonaws.com/backups/Backup.jpg",
        "responsable": "María Fernanda Gómez",
        "fecha": "2026-12-08 11:15",
    },
    {
        "id": 3,
        "titulo": "Certificado SSL/TLS",
        "categoria": "Seguridad",
        "descripcion": "Configuración de cifrado en tránsito y gestión de llaves de acceso mediante políticas IAM.",
        "url": "https://galeria-cloud-imagenes-2026.s3.us-east-1.amazonaws.com/seguridad/Certificado.jpg",
        "responsable": "Emilio Poveda",
        "fecha": "2026-12-08 12:00",
    },
]


@app.get("/api/imagenes")
def listar_imagenes(categoria: Optional[str] = None, buscar: Optional[str] = None):
    resultado = imagenes_db
    if categoria and categoria != "Todas":
        resultado = [
            img for img in resultado if img["categoria"].lower() == categoria.lower()
        ]
    if buscar:
        q = buscar.lower()
        resultado = [
            img
            for img in resultado
            if q in img["titulo"].lower() or q in img["descripcion"].lower()
        ]
    return resultado


@app.get("/api/imagenes/{imagen_id}")
def obtener_imagen(imagen_id: int):
    for img in imagenes_db:
        if img["id"] == imagen_id:
            return img
    raise HTTPException(status_code=404, detail="Imagen no encontrada")


@app.post("/api/imagenes", status_code=201)
def registrar_imagen(imagen: ImagenCreate):
    nuevo_id = max([img["id"] for img in imagenes_db], default=0) + 1
    nueva_imagen = {
        "id": nuevo_id,
        "titulo": imagen.titulo,
        "categoria": imagen.categoria,
        "descripcion": imagen.descripcion,
        "url": imagen.url,
        "responsable": imagen.responsable or "Emilio Poveda",
        "fecha": datetime.now().strftime("%Y-%m-%d %H:%M"),
    }
    imagenes_db.append(nueva_imagen)
    return nueva_imagen