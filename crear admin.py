import os
import sys
from pymongo import MongoClient
import bcrypt

# Conexión a la base de datos MongoDB
client = MongoClient("mongodb://localhost:27018/")
db = client["pmvbike"]  # Base de datos principal.
administradores = db["administradores"]  # Colección para administradores.

# Crear un administrador por defecto si no existe
def crear_admin_por_defecto():
    admin_existente = administradores.find_one({"email": "admin@pmvbike.com"})
    if not admin_existente:
        hashed_password = bcrypt.hashpw((os.environ.get("ADMIN_PASSWORD") or sys.exit("Define la variable de entorno ADMIN_PASSWORD")).encode("utf-8"), bcrypt.gensalt())
        administradores.insert_one({
            "nombre": "Admin Principal",
            "email": "admin@pmvbike.com",
            "password": hashed_password,
            "rol": "admin"
        })
        print("Administrador por defecto creado.")
    else:
        print("El administrador ya existe.")

# Llamar a la función al iniciar la aplicación
crear_admin_por_defecto()