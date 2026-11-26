#!/usr/bin/env python3
"""
Script para ejecutar SafeBike en modo desarrollo local
"""

import os
import sys
from pathlib import Path

# Agregar el directorio actual al path
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

# Importar configuración local
try:
    from config_local import *
    print("✅ Configuración local cargada")
except ImportError:
    print("⚠️  No se pudo cargar config_local.py, usando configuración por defecto")
    MONGODB_URI = "mongodb://localhost:27018/"
    HOST = "127.0.0.1"
    PORT = 5000
    DEBUG = True
    SECRET_KEY = os.environ.get("SECRET_KEY") or os.urandom(32)
    SESSION_COOKIE_SECURE = False

def check_mongodb():
    """Verifica si MongoDB está ejecutándose"""
    try:
        from pymongo import MongoClient
        client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
        client.admin.command('ismaster')
        print("✅ MongoDB está ejecutándose")
        client.close()
        return True
    except Exception as e:
        print(f"❌ MongoDB no está ejecutándose: {e}")
        print("\n🔧 Para iniciar MongoDB localmente:")
        print("1. Instala MongoDB Community Server")
        print("2. Ejecuta: mongod --port 27018")
        print("3. O usa Docker: docker run -d -p 27018:27017 mongo:latest")
        return False

def check_dependencies():
    """Verifica que todas las dependencias estén instaladas"""
    required_packages = [
        'flask', 'pymongo', 'bcrypt', 'qrcode', 'PIL', 'flask_cors', 'flask_socketio'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Paquetes faltantes: {', '.join(missing_packages)}")
        print("\n🔧 Instala las dependencias:")
        print("pip install -r requirements.txt")
        return False
    
    print("✅ Todas las dependencias están instaladas")
    return True

def main():
    """Función principal"""
    print("🚀 Iniciando SafeBike en modo desarrollo local...")
    print("=" * 60)
    
    # Verificar dependencias
    if not check_dependencies():
        sys.exit(1)
    
    # Verificar MongoDB
    if not check_mongodb():
        print("\n❌ No se puede continuar sin MongoDB")
        sys.exit(1)
    
    print("\n✅ Todo listo para ejecutar la aplicación!")
    print(f"🌐 La aplicación estará disponible en: http://{HOST}:{PORT}")
    print(f"📊 Base de datos: {MONGODB_URI}")
    print(f"🔧 Modo debug: {DEBUG}")
    
    print("\n" + "=" * 60)
    print("🚀 Iniciando servidor Flask...")
    
    # Importar y ejecutar la aplicación
    try:
        from app import app, socketio
        
        # Configurar la aplicación para desarrollo local
        app.config['SECRET_KEY'] = SECRET_KEY
        app.config['SESSION_COOKIE_SECURE'] = SESSION_COOKIE_SECURE
        
        print("✅ Aplicación Flask cargada correctamente")
        print("✅ SocketIO configurado correctamente")
        
        # Ejecutar la aplicación
        socketio.run(
            app, 
            host=HOST, 
            port=PORT, 
            debug=DEBUG,
            use_reloader=True
        )
        
    except Exception as e:
        print(f"❌ Error al iniciar la aplicación: {e}")
        print("\n🔧 Verifica que:")
        print("1. MongoDB esté ejecutándose en el puerto 27018")
        print("2. Todas las dependencias estén instaladas")
        print("3. El archivo app.py esté en el mismo directorio")
        sys.exit(1)

if __name__ == "__main__":
    main()
