#!/usr/bin/env python3
"""
Script de inicialización de la base de datos MongoDB para SafeBike
Este script crea todas las colecciones necesarias y sus índices
"""

from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import OperationFailure
import sys
import os

def init_database():
    """Inicializa la base de datos con todas las colecciones y índices necesarios"""
    
    try:
        # Conectar a MongoDB
        print("🔌 Conectando a MongoDB...")
        client = MongoClient("mongodb://0.0.0.0:27018/")
        
        # Verificar conexión
        client.admin.command('ismaster')
        print("✅ Conexión exitosa a MongoDB")
        
        # Seleccionar base de datos
        db = client["pmvbike"]
        print("📊 Usando base de datos: pmvbike")
        
        # Lista de colecciones a crear
        collections = [
            "bicicletas",
            "users", 
            "ubicaciones_gps",
            "dispositivos",
            "administradores"
        ]
        
        # Crear colecciones (MongoDB las crea automáticamente al primer insert)
        print("\n📁 Creando colecciones...")
        for collection_name in collections:
            collection = db[collection_name]
            # Insertar un documento temporal y luego eliminarlo para crear la colección
            temp_doc = {"_temp": True, "created_at": "initialization"}
            result = collection.insert_one(temp_doc)
            collection.delete_one({"_id": result.inserted_id})
            print(f"  ✅ Colección '{collection_name}' creada")
        
        # Crear índices para optimizar consultas
        print("\n🔍 Creando índices...")
        
        # Índices para usuarios
        try:
            db.users.create_index("email", unique=True)
            print("  ✅ Índice único en users.email")
        except OperationFailure as e:
            print(f"  ⚠️  Índice users.email ya existe: {e}")
        
        # Índices para bicicletas
        try:
            db.bicicletas.create_index("email_dueno")
            print("  ✅ Índice en bicicletas.email_dueno")
        except OperationFailure as e:
            print(f"  ⚠️  Índice bicicletas.email_dueno ya existe: {e}")
            
        try:
            db.bicicletas.create_index("dispositivo_id")
            print("  ✅ Índice en bicicletas.dispositivo_id")
        except OperationFailure as e:
            print(f"  ⚠️  Índice bicicletas.dispositivo_id ya existe: {e}")
            
        try:
            db.bicicletas.create_index("estado")
            print("  ✅ Índice en bicicletas.estado")
        except OperationFailure as e:
            print(f"  ⚠️  Índice bicicletas.estado ya existe: {e}")
        
        # Índices para ubicaciones GPS
        try:
            db.ubicaciones_gps.create_index("dispositivo_id")
            print("  ✅ Índice en ubicaciones_gps.dispositivo_id")
        except OperationFailure as e:
            print(f"  ⚠️  Índice ubicaciones_gps.dispositivo_id ya existe: {e}")
            
        try:
            db.ubicaciones_gps.create_index([("hora_servidor", DESCENDING)])
            print("  ✅ Índice en ubicaciones_gps.hora_servidor")
        except OperationFailure as e:
            print(f"  ⚠️  Índice ubicaciones_gps.hora_servidor ya existe: {e}")
        
        # Índices para dispositivos
        try:
            db.dispositivos.create_index("dispositivo_id", unique=True)
            print("  ✅ Índice único en dispositivos.dispositivo_id")
        except OperationFailure as e:
            print(f"  ⚠️  Índice dispositivos.dispositivo_id ya existe: {e}")
            
        try:
            db.dispositivos.create_index("estado")
            print("  ✅ Índice en dispositivos.estado")
        except OperationFailure as e:
            print(f"  ⚠️  Índice dispositivos.estado ya existe: {e}")
        
        # Índices para administradores
        try:
            db.administradores.create_index("email", unique=True)
            print("  ✅ Índice único en administradores.email")
        except OperationFailure as e:
            print(f"  ⚠️  Índice administradores.email ya existe: {e}")
        
        print("\n🎉 Inicialización de base de datos completada exitosamente!")
        print("\n📊 Resumen de colecciones creadas:")
        
        # Mostrar estadísticas de las colecciones
        for collection_name in collections:
            count = db[collection_name].count_documents({})
            print(f"  📁 {collection_name}: {count} documentos")
            
        return True
        
    except Exception as e:
        print(f"❌ Error durante la inicialización: {e}")
        return False
    finally:
        if 'client' in locals():
            client.close()
            print("\n🔌 Conexión cerrada")

def create_sample_admin():
    """Crea un usuario administrador de ejemplo si no existe"""
    try:
        client = MongoClient("mongodb://0.0.0.0:27018/")
        db = client["pmvbike"]
        
        # Verificar si ya existe un administrador
        existing_admin = db.administradores.find_one({"email": "admin@pmvbike.com"})
        
        if not existing_admin:
            import bcrypt
            # La contraseña del admin se toma de la variable de entorno ADMIN_PASSWORD
            hashed_password = bcrypt.hashpw((os.environ.get("ADMIN_PASSWORD") or sys.exit("Define la variable de entorno ADMIN_PASSWORD")).encode("utf-8"), bcrypt.gensalt())
            
            admin_data = {
                "email": "admin@pmvbike.com",
                "password": hashed_password,
                "nombre": "Administrador",
                "rol": "admin",
                "fecha_creacion": "2024-01-01"
            }
            
            db.administradores.insert_one(admin_data)
            print("👤 Usuario administrador creado:")
            print("   Email: admin@pmvbike.com")
            print("   Contraseña: (ver ADMIN_PASSWORD)")
        else:
            print("👤 Usuario administrador ya existe")
            
    except Exception as e:
        print(f"❌ Error al crear administrador: {e}")
    finally:
        if 'client' in locals():
            client.close()

if __name__ == "__main__":
    print("🚀 Iniciando configuración de base de datos SafeBike...")
    print("=" * 50)
    
    success = init_database()
    
    if success:
        print("\n👤 Creando usuario administrador de ejemplo...")
        create_sample_admin()
        
        print("\n" + "=" * 50)
        print("✅ Configuración completada!")
        print("\n📝 Próximos pasos:")
        print("1. Ejecuta tu aplicación Flask: python app.py")
        print("2. Accede con el usuario admin: admin@pmvbike.com (contraseña definida en ADMIN_PASSWORD)")
        print("3. Las colecciones se crearán automáticamente al primer uso")
    else:
        print("\n❌ La configuración falló. Revisa los errores arriba.")
        sys.exit(1)
