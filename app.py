import os
import atexit

from flask import Flask, render_template, request, redirect, url_for, session, send_file, jsonify, flash, make_response, send_from_directory
import ssl
import os
import base64
import json
from io import BytesIO

from pymongo import MongoClient
import bcrypt
from bson import ObjectId
from bson.errors import InvalidId

import qrcode
import io
from PIL import Image
from gridfs import GridFS
from flask_cors import CORS
import uuid
import datetime

from flask_socketio import SocketIO, emit

# Configuración de la aplicación Flask
app = Flask(__name__, static_folder='dist')
app.secret_key = os.environ.get("SECRET_KEY") or os.urandom(32)  # Define SECRET_KEY en el entorno para sesiones estables entre reinicios.

# Configuración para confiar en headers de proxy (como X-Forwarded-Proto)
# from werkzeug.middleware.proxy_fix import ProxyFix
# app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)

client = None
db = None
bicicletas = None
users = None
fs = None
ubicaciones_gps = None

try:
    # Conexión a la base de datos MongoDB
    # En Windows, usar localhost en lugar de 0.0.0.0
    client = MongoClient("mongodb://localhost:27017/")
    # La siguiente línea verificará si la conexión es exitosa
    client.admin.command('ismaster')
    db = client["pmvbike"]  # Base de datos principal.
    
    # Crear colecciones si no existen (MongoDB las crea automáticamente al primer insert)
    bicicletas = db["bicicletas"]  # Colección para bicicletas.
    users = db["users"] # Nueva colección para usuarios.
    fs = GridFS(db)  # Sistema de archivos para almacenar imágenes.
    ubicaciones_gps = db["ubicaciones_gps"]  # Nueva colección para ubicaciones GPS
    
    # Crear colecciones adicionales que se usan en el código
    dispositivos = db["dispositivos"]  # Colección para dispositivos GPS
    administradores = db["administradores"]  # Colección para administradores
    
    # Crear índices para mejorar el rendimiento (opcional pero recomendado)
    try:
        # Índice único para email en usuarios
        users.create_index("email", unique=True)
        # Índice para email_dueno en bicicletas
        bicicletas.create_index("email_dueno")
        # Índice para dispositivo_id en bicicletas
        bicicletas.create_index("dispositivo_id")
        # Índice para estado en bicicletas
        bicicletas.create_index("estado")
        # Índice para dispositivo_id en ubicaciones_gps
        ubicaciones_gps.create_index("dispositivo_id")
        # Índice para dispositivo_id en dispositivos
        dispositivos.create_index("dispositivo_id", unique=True)
        print("✅ Índices creados correctamente")
    except Exception as index_error:
        print(f"⚠️  Algunos índices ya existen: {index_error}")
        
    print("✅ Conexión a MongoDB establecida correctamente")
    print("✅ Base de datos 'pmvbike' conectada")
    print("✅ Colecciones inicializadas")

    # Cerrar conexión al salir para evitar errores de threading en Python 3.13
    def close_mongo_connection():
        if client:
            client.close()
    atexit.register(close_mongo_connection)
    
except Exception as e:
    print(f"❌ Error al conectar con MongoDB: {e}")
    pass

# Lista para almacenar ubicaciones GPS temporalmente.
ubicaciones = []

# Diccionario global para guardar el estado anterior de cada bici
estado_bicis = {}

# Inicialización de SocketIO
socketio = SocketIO(app, cors_allowed_origins="*")

CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:3000"], allow_headers=["Content-Type", "Authorization", "Access-Control-Allow-Credentials", "Cache-Control", "Pragma", "Expires", "Accept"], methods=["GET", "POST", "OPTIONS", "PUT", "DELETE"])

# Agregar manejadores de eventos de SocketIO
@socketio.on('connect')
def handle_connect():
    pass

@socketio.on('disconnect')
def handle_disconnect():
    pass

# -------------------------------
# Funciones de utilidad
# -------------------------------

def hash_password(password):
    """
    Genera un hash seguro para una contraseña.
    """
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed_password, salt

def check_password(password, hashed_password):
    """
    Verifica si una contraseña coincide con su hash.
    """
    return bcrypt.checkpw(password.encode('utf-8'), hashed_password)


def es_admin():
     """
     Verifica si el usuario actual es administrador.
     """
     #Esta es una verificación básica. En una aplicación real, deberías tener un campo 'role' en la colección de usuarios.
     return session.get("email") == "admin@pmvbike.com"

# -------------------------------
# Funciones de utilidad para dispositivos móviles
# -------------------------------

def generate_device_fingerprint(request):
    """
    Genera un fingerprint único del dispositivo basado en características del navegador.
    """
    user_agent = request.headers.get('User-Agent', '')
    accept_language = request.headers.get('Accept-Language', '')
    accept_encoding = request.headers.get('Accept-Encoding', '')
    
    # Características adicionales que pueden ayudar a identificar el dispositivo
    screen_width = request.headers.get('X-Screen-Width', '')
    screen_height = request.headers.get('X-Screen-Height', '')
    timezone = request.headers.get('X-Timezone', '')
    
    # Crear una cadena única combinando todas las características
    fingerprint_string = f"{user_agent}|{accept_language}|{accept_encoding}|{screen_width}|{screen_height}|{timezone}"
    
    # Generar un hash del fingerprint
    import hashlib
    fingerprint_hash = hashlib.md5(fingerprint_string.encode()).hexdigest()
    
    return fingerprint_hash

def get_or_create_device_id(request):
    """
    Obtiene o crea un ID de dispositivo usando múltiples estrategias.
    """
    # 1. Intentar obtener de cookies
    dispositivo_id = request.cookies.get('dispositivo_id')
    
    # 2. Si no hay cookie, intentar obtener de headers personalizados (enviados por JavaScript)
    if not dispositivo_id:
        dispositivo_id = request.headers.get('X-Device-ID')
    
    # 3. Si no hay ID, generar uno basado en fingerprint
    if not dispositivo_id:
        fingerprint = generate_device_fingerprint(request)
        dispositivo_id = f"mobile_{fingerprint}"
    
    return dispositivo_id

def save_device_id_to_db(dispositivo_id, request):
    """
    Guarda o actualiza el dispositivo en la base de datos.
    """
    ahora = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    
    # Obtener información adicional del dispositivo
    user_agent = request.headers.get('User-Agent', '')
    ip_address = request.remote_addr
    
    # Verificar si el dispositivo ya está registrado
    dispositivo_existente = db["dispositivos"].find_one({"dispositivo_id": dispositivo_id})
    
    if not dispositivo_existente:
        # Registrar el dispositivo si no existe
        db["dispositivos"].insert_one({
            "dispositivo_id": dispositivo_id,
            "estado": "disponible",
            "fecha_registro": ahora,
            "tipo": "movil",
            "user_agent": user_agent,
            "ip_address": ip_address,
            "ultima_actividad": ahora
        })
        print(f"Dispositivo móvil registrado: {dispositivo_id}")
        return True
    else:
        # Actualizar la última actividad
        db["dispositivos"].update_one(
            {"dispositivo_id": dispositivo_id},
            {"$set": {"ultima_actividad": ahora}}
        )
        return False

# -------------------------------
# Rutas principales
# -------------------------------

@app.route("/")
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route("/ver_qr/<bicicleta_id>")
def ver_qr(bicicleta_id):
    print(f"Recibido ID: {bicicleta_id}")
    try:
        bicicleta_obj_id = ObjectId(bicicleta_id)
    except InvalidId:
        print("ID inválido")
        return "ID de bicicleta inválido.", 400

    bicicleta = bicicletas.find_one({"_id": bicicleta_obj_id})
    print(f"Resultado de búsqueda: {bicicleta}")
    if not bicicleta:
        print("No encontrada en MongoDB")
        return "Bicicleta no encontrada.", 404

    dueno_email = bicicleta.get("email_dueno")
    print(f"Email dueño: {dueno_email}")
    
    dueno_data = {}
    if dueno_email:
        # Buscar los datos del dueño en la colección users
        dueno_data = users.find_one({"email": dueno_email}) or {}
    
    # Si no encontramos el dueño en la colección users, usamos datos de la bicicleta si existen (para compatibilidad hacia atrás)
    if not dueno_data:
         dueno_data = bicicleta # Usar datos de la bicicleta como fallback

    # Preparar los datos para el QR
    qr_data = {
        "dueño": dueno_data.get("nombre_dueno", "Desconocido"),
        "email": dueno_data.get("email", "Desconocido"),
        "telefono": dueno_data.get("telefono", "No registrado"),
        "marca": bicicleta.get("marca_bicicleta", "Desconocido"),
        "numero_chasis": bicicleta.get("numero_chasis", "No registrado"),
        "color": bicicleta.get("color", "Desconocido"),
        "detalles": bicicleta.get("detalles", "Sin detalles")
    }
    
    # Crear la cadena para el QR (usando saltos de línea visibles en algunos lectores)
    qr_string = (
        f"Dueño: {qr_data.get('dueño', '')}\n"
        f"Email: {qr_data.get('email', '')}\n"
        f"Teléfono: {qr_data.get('telefono', '')}\n"
        f"Marca: {qr_data.get('marca', '')}\n"
        f"Color: {qr_data.get('color', '')}\n"
        f"Detalles: {qr_data.get('detalles', '')}\n"
        f"Número de Chasis: {qr_data.get('numero_chasis', '')}"
    )

    # Generar el código QR
    qr = qrcode.QRCode(box_size=10, border=4)
    qr.add_data(qr_string)
    qr.make(fit=True)
    img_io = io.BytesIO()
    img = qr.make_image(fill_color="black", back_color="white")
    img.save(img_io, 'PNG')
    img_io.seek(0)

    # Devolver la imagen del QR con cabecera de descarga
    return send_file(img_io, mimetype='image/png', as_attachment=True, download_name=f'qr_bicicleta_{bicicleta_id}.png')

@app.route('/<path:path>')
def serve_react_app(path):
    # Primero, intenta servir archivos estáticos de la app de React (desde 'dist')
    if os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    
    # Si no se encuentra, intenta servir archivos desde el directorio 'public'
    if os.path.exists(os.path.join('public', path)):
        return send_from_directory('public', path)
        
    # Si no se encuentra en ninguno, sirve el index.html para el enrutamiento del cliente de React
    return send_from_directory(app.static_folder, 'index.html')

@app.route("/registro", methods=["POST"])
def registro():
    """
    Registra un nuevo usuario.
    """
    if request.method == "POST":
        # Obtener datos del JSON enviado por el frontend
        data = request.get_json()
        nombre_dueno = data.get("nombre_dueno")
        email = data.get("email")
        telefono = data.get("telefono")
        password = data.get("password")

        # Validar que los campos requeridos estén completos.
        if not all([nombre_dueno, email, telefono, password]):
            return jsonify({"success": False, "message": "Todos los campos son obligatorios."}), 400

        # Verificar si el usuario (email) ya existe (búsqueda insensible a mayúsculas/minúsculas en la colección users).
        # Usamos $regex con la opción 'i' para insensibilidad a mayúsculas/minúsculas.
        existing_user = users.find_one({"email": { "$regex": f"^{email}$", "$options": "i" }})
        if existing_user:
            return jsonify({"success": False, "message": "El correo ya está registrado."}), 400

        # Generar hash de la contraseña.
        hashed_password, salt = hash_password(password)

        # Insertar datos del usuario en la base de datos (en la colección users).
        user_data = {
            "nombre_dueno": nombre_dueno,
            "email": email,
            "telefono": telefono,
            "hashed_password": hashed_password,
            "salt": salt,
        }
        try:
            result = users.insert_one(user_data) # <-- Fixing this line to use 'users'
            # Respuesta al frontend indicando éxito
            return jsonify({"success": True, "message": "Registro exitoso. Por favor, inicia sesión."}), 200
        except Exception as e:
            # Log de error en la consola del servidor
            #print(f"Error al insertar usuario en colección 'users': {e}")
            # Respuesta al frontend indicando error
            return jsonify({"success": False, "message": f"Error en el registro: {str(e)}"}), 500

    # Si llega un GET, esto podría indicar un acceso directo o no esperado
    return jsonify({"success": False, "message": "Método no permitido para esta ruta."}), 405

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        if db is None:
            return jsonify({'success': False, 'message': 'Error de conexión con la base de datos.'}), 500
        data = request.json
        email = data.get("email")
        password = data.get("password")
        admin = db["administradores"].find_one({"email": email})
        if admin:
            if bcrypt.checkpw(password.encode('utf-8'), admin["password"]):
                session["email"] = email
                session["user"] = email
                session["role"] = admin.get("rol", "admin")
                return jsonify({'success': True, 'user': {'email': email, 'name': admin.get("nombre", "Administrador"), 'role': admin.get("rol", "admin")}})
            else:
                return jsonify({'success': False, 'message': 'Contraseña incorrecta.'}), 401
        user_data = users.find_one({"email": { "$regex": f"^{email}$", "$options": "i" }})
        if not user_data:
            return jsonify({'success': False, 'message': 'El correo electrónico no está registrado.'}), 401
        hashed_pw = user_data.get("hashed_password")
        if not hashed_pw or not isinstance(hashed_pw, (bytes, str)):
            return jsonify({'success': False, 'message': 'Cuenta de usuario incompleta o inválida. Por favor, contacte al soporte.'}), 401
        if not check_password(password, hashed_pw):
            return jsonify({'success': False, 'message': 'Contraseña incorrecta.'}), 401
        session["email"] = email
        session["user"] = email
        session["role"] = "user"
        return jsonify({'success': True, 'user': {'email': email, 'name': user_data.get("nombre_dueno"), 'role': 'user'}})
    return send_from_directory(app.static_folder, 'index.html')

@app.route("/perfil", methods=["GET"])
def perfil():
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    if "email" not in session:
        return jsonify({'success': False, 'message': 'No has iniciado sesión.'}), 401
    
    usuario_email = session["email"]
    user_data = users.find_one({"email": usuario_email})
    nombre_dueno = user_data.get("nombre_dueno", "Usuario") if user_data else "Usuario"
    telefono_dueno_user = user_data.get("telefono", "No especificado") if user_data else "No especificado"
    foto_id_perfil = user_data.get("foto_id_perfil") if user_data else None
    foto_perfil_url = url_for("get_foto", foto_id=foto_id_perfil, _external=True) if foto_id_perfil else None
    
    # Obtener las bicicletas del usuario
    bicicletas_usuarios = list(bicicletas.find({"email_dueno": usuario_email}))
    registered_bikes = [
        {
            "id": str(bici["_id"]),
            "brand": bici.get("marca_bicicleta", "Desconocido"),
            "chassis": bici.get("numero_chasis", "No registrado"),
            "color": bici.get("color", "Desconocido"),
            "photo": url_for("get_foto", foto_id=bici["foto_id"], _external=True) if bici.get("foto_id") else None,
            "details": bici.get("detalles", ""),
            "gpsId": bici.get("dispositivo_id", ""),
            "isStolen": bici.get("estado", "segura") == "robada",
            "duenio": bici.get("nombre_dueno", "Desconocido"),
            "email_dueno": bici.get("email_dueno", "Desconocido"),
            "telefono_dueno": bici.get("telefono_dueno", "No especificado"),
            "lat": bici.get("ubicacion_actual", {}).get("latitud"),
            "lng": bici.get("ubicacion_actual", {}).get("longitud"),
        }
        for bici in bicicletas_usuarios
    ]
    
    # Obtener todas las bicicletas robadas para el mapa
    bicicletas_robadas_db = list(bicicletas.find({"estado": "robada"}))
    stolen_bikes_map = []
    for bici in bicicletas_robadas_db:
        dueno_email = bici.get("email_dueno")
        nombre_dueno_bici = bici.get("nombre_dueno", "Desconocido")
        telefono_dueno_bici = bici.get("telefono_dueno", "No especificado")
        foto_perfil_url_dueno = None

        if dueno_email:
            owner_user_data = users.find_one({"email": dueno_email})
            if owner_user_data:
                nombre_dueno_bici = owner_user_data.get("nombre_dueno", nombre_dueno_bici)
                telefono_dueno_bici = owner_user_data.get("telefono", telefono_dueno_bici)
                foto_id = owner_user_data.get("foto_id_perfil")
                if foto_id:
                    foto_perfil_url_dueno = url_for("get_foto", foto_id=foto_id, _external=True)

        stolen_bikes_map.append({
            "id": str(bici["_id"]),
            "brand": bici.get("marca_bicicleta", "Desconocido"),
            "duenio": nombre_dueno_bici,
            "email_dueno": dueno_email,
            "telefono_dueno": telefono_dueno_bici or "No especificado",
            "lat": (bici.get("ubicacion_actual") or {}).get("latitud"),
            "lng": (bici.get("ubicacion_actual") or {}).get("longitud"),
            "ownerPhotoUrl": foto_perfil_url_dueno
        })

    return jsonify({
        'success': True, 
        'user': {'email': usuario_email, 'name': nombre_dueno, 'phone': telefono_dueno_user, 'photoUrl': foto_perfil_url}, 
        'registered_bikes': registered_bikes,
        'stolen_bikes_map': stolen_bikes_map # Devolver también las bicis robadas
    })

@app.route('/registrargps')
def registrar_gps():
    """Registra el dispositivo móvil y devuelve una página para obtener GPS."""
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    
    # Obtener o crear ID del dispositivo
    dispositivo_id = get_or_create_device_id(request)
    
    # Guardar en la base de datos
    is_new_device = save_device_id_to_db(dispositivo_id, request)
    
    # Crear respuesta con cookie y datos del dispositivo
    response_data = {
        "success": True,
        "dispositivo_id": dispositivo_id,
        "is_new_device": is_new_device,
        "message": "Dispositivo registrado correctamente"
    }
    
    response = jsonify(response_data)
    response.set_cookie('dispositivo_id', dispositivo_id, max_age=60*60*24*365*10)  # 10 años
    
    return response

@app.route('/datosgps', methods=['POST'])
def recibir_gps():
    """Recibe los datos GPS desde dispositivos móviles."""
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    
    try:
        data = request.get_json(force=True)
        print(f"Datos GPS recibidos: {data}")

        if data is None:
            print("No se recibió JSON")
            return jsonify({"success": False, "message": "No JSON"}), 400

        # Obtener el ID del dispositivo usando múltiples estrategias
        dispositivo_id = get_or_create_device_id(request)
        
        # Si el dispositivo no está en la base de datos, registrarlo
        save_device_id_to_db(dispositivo_id, request)

        lat = data.get('latitud')
        lon = data.get('longitud')
        accuracy = data.get('precision', None)  # Precisión del GPS
        timestamp = data.get('timestamp', None)  # Timestamp del dispositivo
        
        ahora = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        if lat is not None and lon is not None:
            # Guardar en la lista de ubicaciones temporal
            ubicaciones.append({
                'hora': ahora, 
                'dispositivo_id': dispositivo_id, 
                'latitud': lat, 
                'longitud': lon,
                'precision': accuracy,
                'timestamp_dispositivo': timestamp
            })

            # Guardar en la base de datos de ubicaciones GPS
            ubicacion_data = {
                'dispositivo_id': dispositivo_id,
                'latitud': lat,
                'longitud': lon,
                'precision': accuracy,
                'timestamp_dispositivo': timestamp,
                'hora_servidor': ahora,
                'tipo': 'movil'
            }
            
            # Insertar en la colección de ubicaciones GPS
            ubicaciones_gps.insert_one(ubicacion_data)

            # Obtener el estado actual de la bicicleta para incluirlo en la emisión
            bicicleta_asociada = bicicletas.find_one({"dispositivo_id": dispositivo_id})
            
            # Si no hay bicicleta asociada, no emitimos una actualización de bicicleta.
            if not bicicleta_asociada:
                print(f"📍 Datos GPS móvil -> Dispositivo: {dispositivo_id} (no asignado), Latitud: {lat}, Longitud: {lon}, Hora: {ahora}")
                return jsonify({
                    "success": True, 
                    "message": "Datos GPS recibidos (dispositivo no asignado)",
                    "dispositivo_id": dispositivo_id
                }), 200

            is_stolen_status = bicicleta_asociada.get("estado") == "robada"

            # Obtener datos del dueño si existen
            duenio = bicicleta_asociada.get("nombre_dueno", "Desconocido")
            email_dueno = bicicleta_asociada.get("email_dueno", "Desconocido")
            telefono_dueno = bicicleta_asociada.get("telefono", "Desconocido")
            brand = bicicleta_asociada.get("marca_bicicleta", "Desconocido")
            bike_object_id = str(bicicleta_asociada["_id"])

            # Emitir evento de ubicación actualizada
            socketio.emit('ubicacion_actualizada', {
                'bike_id': bike_object_id, # CORREGIDO: Usar el ObjectId de la bicicleta
                'latitud': lat,
                'longitud': lon,
                'precision': accuracy,
                'isStolen': is_stolen_status,
                'duenio': duenio,
                'email_dueno': email_dueno,
                'telefono_dueno': telefono_dueno,
                'brand': brand,
                'tipo_dispositivo': 'movil'
            })

            # Emitir SOLO si el estado de robo cambió
            estado_anterior = estado_bicis.get(dispositivo_id)
            if estado_anterior is None or estado_anterior != is_stolen_status:
                socketio.emit('estado_robo_cambiado', {
                    'bike_id': bike_object_id,
                    'isStolen': is_stolen_status
                })
            estado_bicis[dispositivo_id] = is_stolen_status

            # Actualizar la ubicación de la bicicleta robada si corresponde
            bicicleta_robada = bicicletas.find_one({"dispositivo_id": dispositivo_id, "estado": "robada"})
            if bicicleta_robada:
                bicicletas.update_one(
                    {"_id": bicicleta_robada["_id"]},
                    {"$set": {
                        "ubicacion_actual": {
                            "latitud": lat, 
                            "longitud": lon, 
                            "hora": ahora,
                            "precision": accuracy
                        }
                    }}
                )

            # Guardar en el archivo de historial
            with open('historial_gps.txt', 'a') as f:
                f.write(f"{ahora} - Dispositivo: {dispositivo_id}, Latitud: {lat}, Longitud: {lon}, Precisión: {accuracy}\n")

            print(f"📍 Datos GPS móvil -> Dispositivo: {dispositivo_id}, Latitud: {lat}, Longitud: {lon}, Hora: {ahora}")

            return jsonify({
                "success": True, 
                "message": "Datos GPS recibidos correctamente",
                "dispositivo_id": dispositivo_id
            }), 200
        else:
            print("Faltan datos de latitud o longitud en el JSON")
            return jsonify({"success": False, "message": "Faltan datos de latitud o longitud"}), 400
    except Exception as e:
        print(f"Error al procesar los datos GPS móvil: {e}")
        return jsonify({"success": False, "message": f"Error: {str(e)}"}), 500

@app.route('/dispositivo/info', methods=['GET'])
def get_device_info():
    """Obtiene información del dispositivo actual."""
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    
    dispositivo_id = get_or_create_device_id(request)
    
    # Buscar información del dispositivo en la base de datos
    dispositivo_info = db["dispositivos"].find_one({"dispositivo_id": dispositivo_id})
    
    if dispositivo_info:
        return jsonify({
            "success": True,
            "dispositivo_id": dispositivo_id,
            "estado": dispositivo_info.get("estado"),
            "fecha_registro": dispositivo_info.get("fecha_registro"),
            "ultima_actividad": dispositivo_info.get("ultima_actividad"),
            "tipo": dispositivo_info.get("tipo", "movil")
        })
    else:
        return jsonify({
            "success": False,
            "message": "Dispositivo no encontrado"
        }), 404

@app.route('/dispositivo/ubicaciones/<dispositivo_id>', methods=['GET'])
def get_device_locations(dispositivo_id):
    """Obtiene el historial de ubicaciones de un dispositivo específico."""
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    
    try:
        # Obtener las últimas 100 ubicaciones del dispositivo
        ubicaciones_dispositivo = list(ubicaciones_gps.find(
            {"dispositivo_id": dispositivo_id},
            sort=[("hora_servidor", -1)]
        ).limit(100))
        
        ubicaciones_formateadas = []
        for ubicacion in ubicaciones_dispositivo:
            ubicaciones_formateadas.append({
                "latitud": ubicacion.get("latitud"),
                "longitud": ubicacion.get("longitud"),
                "precision": ubicacion.get("precision"),
                "hora": ubicacion.get("hora_servidor"),
                "timestamp_dispositivo": ubicacion.get("timestamp_dispositivo")
            })
        
        return jsonify({
            "success": True,
            "dispositivo_id": dispositivo_id,
            "ubicaciones": ubicaciones_formateadas,
            "total": len(ubicaciones_formateadas)
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error al obtener ubicaciones: {str(e)}"
        }), 500

@app.route('/log')
def mostrar_log():
    """Muestra el historial de ubicaciones leyendo directo del archivo historial_gps.txt."""
    historial = []  # esta lista es solo para esta función
    try:
        with open('historial_gps.txt', 'r') as f:
            for linea in f:
                partes = linea.strip().split(' - ')
                if len(partes) == 2:
                    hora, datos = partes
                    datos_partes = datos.split(', ')
                    dispositivo_id = datos_partes[0].split(': ')[1]
                    latitud = float(datos_partes[1].split(': ')[1])
                    longitud = float(datos_partes[2].split(': ')[1])
                    historial.append({
                        'hora': hora,
                        'dispositivo_id': dispositivo_id,
                        'latitud': latitud,
                        'longitud': longitud
                    })
    except FileNotFoundError:
        print("El archivo historial_gps.txt no existe aún.")
    except Exception as e:
        print(f"Error al leer historial: {e}")

    return render_template('log.html', ubicaciones=historial)

@app.route("/foto/<foto_id>")
def get_foto(foto_id):
    try:
        file = fs.get(ObjectId(foto_id))
        # Intentar obtener el mimetype del archivo o de los metadatos
        mimetype = getattr(file, 'content_type', None)
        if not mimetype and hasattr(file, "metadata") and file.metadata:
            mimetype = file.metadata.get("contentType")
        if not mimetype:
            mimetype = "image/png"
        return send_file(file, mimetype=mimetype)
    except Exception as e:
        return f"Foto no encontrada: {e}", 404

@app.route("/reportar_robo/<bicicleta_id>", methods=["POST"])
def reportar_robo(bicicleta_id):
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    try:
        bicicleta_obj_id = ObjectId(bicicleta_id)
    except InvalidId:
        return jsonify({"success": False, "message": "ID de bicicleta inválido."}), 400
    bicicleta = bicicletas.find_one({"_id": bicicleta_obj_id})
    if not bicicleta:
        return jsonify({"success": False, "message": "La bicicleta no existe."}), 404
    if bicicleta.get("estado") == "robada":
        return jsonify({"success": False, "message": "La bicicleta ya está reportada como robada."}), 400
    usuario_email = session.get("email")
    if not usuario_email:
        return jsonify({"success": False, "message": "No has iniciado sesión."}), 401
    dispositivo_id = bicicleta.get("dispositivo_id")
    ubicacion_actual = bicicleta.get("ubicacion_actual")
    update_result = bicicletas.update_one({"_id": bicicleta_obj_id}, {"$set": {"estado": "robada", "email_reporto_robo": usuario_email}})
    if update_result.modified_count == 1:
        socket_data = {
            "bike_id": str(bicicleta_obj_id),
            "latitud": ubicacion_actual.get("latitud") if ubicacion_actual else None,
            "longitud": ubicacion_actual.get("longitud") if ubicacion_actual else None,
            "lugar": ubicacion_actual.get("lugar", "Última ubicación conocida") if ubicacion_actual else "Sin GPS",
            "duenio": bicicleta.get("nombre_dueno", "Desconocido"),
            "email_dueno": bicicleta.get("email_dueno", "Desconocido"),
            "telefono_dueno": bicicleta.get("telefono_dueno", "Desconocido"),
            "isStolen": True
        }
        socketio.emit('ubicacion_actualizada', socket_data)
        return jsonify({"success": True, "message": "La bicicleta ha sido reportada como robada."}), 200
    else:
        return jsonify({"success": False, "message": "No se pudo reportar la bicicleta como robada."}), 400

@app.route("/reportar_recuperacion/<bicicleta_id>", methods=["POST"])
def reportar_recuperacion(bicicleta_id):
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    try:
        bicicleta_obj_id = ObjectId(bicicleta_id)
    except InvalidId:
        return jsonify({"success": False, "message": "ID de bicicleta inválido."}), 400
    bicicleta = bicicletas.find_one({"_id": bicicleta_obj_id})
    if not bicicleta:
        return jsonify({"success": False, "message": "La bicicleta no existe."}), 404
    usuario_actual = session.get("email")
    if bicicleta.get("email_dueno") != usuario_actual:
        return jsonify({"success": False, "message": "No tienes permiso para reportar esta bicicleta como recuperada."}), 403
    if bicicleta.get("estado") == "robada":
        update_result = bicicletas.update_one({"_id": bicicleta_obj_id}, {"$set": {"estado": "segura"}})
        if update_result.modified_count == 1:
            socket_data = {
                "bike_id": str(bicicleta_obj_id),
                "latitud": bicicleta.get("ubicacion_actual", {}).get("latitud"),
                "longitud": bicicleta.get("ubicacion_actual", {}).get("longitud"),
                "lugar": bicicleta.get("ubicacion_actual", {}).get("lugar", "Última ubicación conocida"),
                "duenio": bicicleta.get("nombre_dueno", "Desconocido"),
                "email_dueno": bicicleta.get("email_dueno", "Desconocido"),
                "isStolen": False
            }
            socketio.emit('ubicacion_actualizada', socket_data)
            return jsonify({"success": True, "message": "Se reportó la bicicleta como recuperada con éxito."}), 200
        else:
            return jsonify({"success": False, "message": "No se pudo actualizar el estado de la bicicleta."}), 500
    else:
        return jsonify({"success": False, "message": "La bicicleta ya está en estado segura."}), 400

@app.route("/agregar_bicicleta", methods=["POST"])
def agregar_bicicleta():
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    try:
        # Obtener los datos del formulario
        marca = request.form.get("marca_bicicleta")
        color = request.form.get("color")
        num_serie = request.form.get("num_chasis")
        foto = request.files.get("foto_bicicleta")

        # Validar los datos requeridos
        if not marca or not num_serie or not foto:
            return jsonify({"success": False, "message": "Por favor, completa todos los campos requeridos."}), 400

        # Validar el tipo de archivo
        allowed_mimetypes = {
            'image/jpeg', 'image/png', 'image/gif', 'image/webp', 
            'image/heic', 'image/heif', 'image/jpg'
        }
        
        if foto.content_type not in allowed_mimetypes:
            return jsonify({
                "success": False, 
                "message": "Formato de imagen no soportado. Por favor, usa JPG, PNG, GIF, WEBP o HEIC."
            }), 400

        # Obtener el email del usuario actual desde la sesión
        usuario_email = session.get("email")
        if not usuario_email:
            return jsonify({"success": False, "message": "No se pudo identificar al usuario. Por favor, inicia sesión nuevamente."}), 401

        # Obtener el nombre y teléfono del dueño
        usuario = users.find_one({"email": usuario_email})
        if usuario:
            nombre_dueno = usuario.get("nombre_dueno", "Desconocido")
            telefono_dueno = usuario.get("telefono", "No especificado")
        else:
            nombre_dueno = "Desconocido"
            telefono_dueno = "No especificado"

        try:
            # Procesar la imagen antes de guardarla
            img = Image.open(foto)
            # Convertir a RGB si es necesario (para manejar RGBA y otros formatos)
            if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                background = Image.new('RGB', img.size, (255, 255, 255))
                background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = background
            
            # Convertir a JPEG para consistencia
            img_io = BytesIO()
            img.save(img_io, 'JPEG', quality=85)
            img_io.seek(0)
            
            # Guardar la foto procesada en GridFS
            foto_id = fs.put(
                img_io,
                content_type='image/jpeg',
                filename=foto.filename
            )
        except Exception as e:
            return jsonify({
                "success": False,
                "message": f"Error al procesar la imagen: {str(e)}"
            }), 400

        # Insertar la bicicleta en la base de datos
        nueva_bicicleta = {
            "marca_bicicleta": marca,
            "color": color,
            "numero_chasis": num_serie,
            "foto_id": foto_id,
            "estado": "segura",
            "email_dueno": usuario_email,
            "nombre_dueno": nombre_dueno,
            "telefono_dueno": telefono_dueno,
        }
        result = bicicletas.insert_one(nueva_bicicleta)

        return jsonify({"success": True, "message": "Bicicleta agregada con éxito."}), 200
    except Exception as e:
        return jsonify({"success": False, "message": f"Error al agregar la bicicleta: {str(e)}"}), 500

@app.route("/bicicletas_robadas", methods=["GET"])
def bicicletas_robadas():
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    if db is None:
        return jsonify({"success": False, "message": "Error de conexión con la base de datos."}), 500
    try:
        bicicletas_robadas = list(bicicletas.find({"estado": "robada"}))
        stolen_bikes = []
        for bici in bicicletas_robadas:
            dueno_email = bici.get("email_dueno")
            nombre_dueno = bici.get("nombre_dueno", "Desconocido")
            telefono_dueno = bici.get("telefono_dueno", "No especificado")
            foto_perfil_url_dueno = None

            if dueno_email:
                user_data = users.find_one({"email": dueno_email})
                if user_data:
                    nombre_dueno = user_data.get("nombre_dueno", nombre_dueno)
                    telefono_dueno = user_data.get("telefono", telefono_dueno)
                    foto_id = user_data.get("foto_id_perfil")
                    if foto_id:
                        foto_perfil_url_dueno = url_for("get_foto", foto_id=foto_id, _external=True)
            
            stolen_bikes.append({
                "id": str(bici["_id"]),
                "brand": bici.get("marca_bicicleta", "Desconocido"),
                "lat": bici.get("ubicacion_actual", {}).get("latitud"),
                "lng": bici.get("ubicacion_actual", {}).get("longitud"),
                "ownerName": nombre_dueno,
                "ownerEmail": dueno_email,
                "ownerPhone": telefono_dueno,
                "ownerPhotoUrl": foto_perfil_url_dueno
            })
        return jsonify(stolen_bikes)
    except Exception as e:
        return jsonify({"error": "Error al obtener bicicletas robadas"}), 500

@app.route("/borrar_bicicleta/<bicicleta_id>", methods=["POST"])
def borrar_bicicleta(bicicleta_id):
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    from bson import ObjectId

    try:
        # Validar que el bicicleta_id sea un ObjectId válido
        bicicleta_obj_id = ObjectId(bicicleta_id)
    except InvalidId:
        return jsonify({"success": False, "message": "ID de bicicleta inválido."}), 400

    # Buscar la bicicleta antes de borrarla para obtener el dispositivo_id y el foto_id
    bicicleta_a_borrar = bicicletas.find_one({"_id": bicicleta_obj_id})

    if not bicicleta_a_borrar:
        return jsonify({"success": False, "message": "La bicicleta no existe."}), 404

    # Obtener el dispositivo_id y el foto_id si existen
    dispositivo_id = bicicleta_a_borrar.get("dispositivo_id")
    foto_id = bicicleta_a_borrar.get("foto_id")

    # --- Eliminar la bicicleta ---
    result = bicicletas.delete_one({"_id": bicicleta_obj_id})

    if result.deleted_count == 1:
        # Si la bicicleta se eliminó con éxito:

        # --- Eliminar la foto asociada de GridFS (si existe) ---
        if foto_id:
            try:
                fs.delete(foto_id)
                #print(f"Foto {foto_id} asociada a la bicicleta eliminada ({bicicleta_id}) borrada de GridFS.")
            except Exception as e:
                print(f"[ERROR] No se pudo borrar la foto {foto_id} de GridFS: {e}")
        # --- Fin eliminación foto ---

        # --- Actualizar estado del dispositivo GPS a "disponible" (si estaba vinculado) ---
        if dispositivo_id:
            db["dispositivos"].update_one(
                {"dispositivo_id": dispositivo_id},
                {"$set": {"estado": "disponible"}}
            )
            #print(f"Dispositivo GPS {dispositivo_id} vinculado a la bicicleta eliminada ({bicicleta_id}) marcado como disponible.")
        # --- Fin actualización dispositivo GPS ---

        return jsonify({"success": True, "message": "Bicicleta eliminada correctamente."})
    else:
        # Esto podría pasar si la bicicleta no se encontró (ya verificamos arriba, pero como fallback)
        return jsonify({"success": False, "message": "No se pudo eliminar la bicicleta."}), 404

@app.route("/asignar_dispositivo/<bicicleta_id>", methods=["POST"])
def asignar_dispositivo(bicicleta_id):
    if not es_admin():
        return jsonify({"success": False, "message": "No tienes permisos para realizar esta acción."}), 403

    data = request.get_json() or request.form
    dispositivo_id = data.get("dispositivo_id")
    if not dispositivo_id:
        return jsonify({"success": False, "message": "Debes seleccionar un dispositivo."}), 400

    bicicletas.update_one(
        {"_id": ObjectId(bicicleta_id)},
        {"$set": {"dispositivo_id": dispositivo_id}}
    )
    db["dispositivos"].update_one(
        {"dispositivo_id": dispositivo_id},
        {"$set": {"estado": "no disponible"}}
    )
    return jsonify({"success": True, "message": "Dispositivo asignado con éxito."}), 200

@app.route("/desvincular_dispositivo/<bicicleta_id>", methods=["POST"])
def desvincular_dispositivo(bicicleta_id):
    if not es_admin():
        return jsonify({"success": False, "message": "No tienes permisos para realizar esta acción."}), 403

    bicicleta = bicicletas.find_one({"_id": ObjectId(bicicleta_id)})
    if not bicicleta:
        return jsonify({"success": False, "message": "La bicicleta no existe."}), 404

    dispositivo_id = bicicleta.get("dispositivo_id")
    if not dispositivo_id:
        return jsonify({"success": False, "message": "La bicicleta no tiene un dispositivo asignado."}), 400

    bicicletas.update_one(
        {"_id": ObjectId(bicicleta_id)},
        {"$unset": {"dispositivo_id": ""}}
    )
    db["dispositivos"].update_one(
        {"dispositivo_id": dispositivo_id},
        {"$set": {"estado": "disponible"}}
    )
    return jsonify({"success": True, "message": "Dispositivo desvinculado con éxito."}), 200

@app.route("/admin", methods=["GET"])
def admin_dashboard():
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    # Siempre responde JSON si no está autorizado
    if db is None:
        return jsonify({"success": False, "message": "Error de conexión con la base de datos."}), 500
    if not session.get("user") or session.get("role") != "admin":
        return jsonify({"success": False, "message": "No autorizado"}), 401

    try:
        todas_bicicletas_db = list(bicicletas.find())
        bicicletas_para_frontend = []
        for bici in todas_bicicletas_db:
            dueno_email = bici.get("email_dueno")
            nombre_dueno = bici.get("nombre_dueno", "Desconocido")
            telefono_dueno = bici.get("telefono_dueno", None)
            foto_perfil_url_dueno = None

            if dueno_email:
                user_data = users.find_one({"email": dueno_email})
                if user_data:
                    nombre_dueno = user_data.get("nombre_dueno", nombre_dueno)
                    telefono_dueno = user_data.get("telefono", telefono_dueno)
                    foto_id = user_data.get("foto_id_perfil")
                    if foto_id:
                        foto_perfil_url_dueno = url_for("get_foto", foto_id=foto_id, _external=True)
            
            bicicletas_para_frontend.append({
                "id": str(bici["_id"]),
                "brand": bici.get("marca_bicicleta", "Desconocido"),
                "chassis": bici.get("numero_chasis", "No registrado"),
                "color": bici.get("color", "Desconocido"),
                "userId": dueno_email,
                "gpsId": bici.get("dispositivo_id", None),
                "isStolen": bici.get("estado", "segura") == "robada",
                "estado": bici.get("estado", "segura"),
                "hasGps": bool(bici.get("dispositivo_id")),
                "ownerName": nombre_dueno,
                "ownerPhone": telefono_dueno or "No especificado",
                "lat": (bici.get("ubicacion_actual") or {}).get("latitud"),
                "lng": (bici.get("ubicacion_actual") or {}).get("longitud"),
                "ownerPhotoUrl": foto_perfil_url_dueno
            })
        todos_dispositivos_db = list(db["dispositivos"].find())
        dispositivos_para_frontend = []
        for gps in todos_dispositivos_db:
            dispositivo_id = gps.get("dispositivo_id")
            if not dispositivo_id:
                continue  # Salta los GPS sin ID
            bicicleta_asignada = bicicletas.find_one({"dispositivo_id": dispositivo_id})
            assigned_bike_id = str(bicicleta_asignada["_id"]) if bicicleta_asignada else None
            dispositivos_para_frontend.append({
                "id": dispositivo_id,
                "status": 'available' if gps.get('estado') == 'disponible' else 'active',
                "assignedToBikeId": assigned_bike_id
            })
        return jsonify({"success": True, "bikes": bicicletas_para_frontend, "gpsDevices": dispositivos_para_frontend}), 200
    except Exception as e:
        return jsonify({"success": False, "message": f"Error al cargar datos: {str(e)}"}), 500

@app.route("/logout")
def logout():
    session.pop("email", None)
    session.pop("user", None)
    session.pop("role", None)
    return redirect(url_for("home"))

@app.route("/editar_bicicleta/<bicicleta_id>", methods=["POST"])
def editar_bicicleta(bicicleta_id):
    if "text/html" in request.headers.get("Accept", ""):
        return send_from_directory(app.static_folder, 'index.html')
    from bson import ObjectId
    data = request.form

    update_fields = {
        "marca_bicicleta": data.get("marca_bicicleta"),
        "color": data.get("color"),
        "numero_chasis": data.get("num_chasis"),
        "detalles": data.get("detalles"),
        "dispositivo_id": data.get("gpsId")
    }
    # Elimina campos vacíos
    update_fields = {k: v for k, v in update_fields.items() if v is not None}

    # Manejar imagen nueva si se envía
    if 'foto_bicicleta' in request.files:
        nueva_foto = request.files['foto_bicicleta']
        if nueva_foto:
            # Validar el tipo de archivo
            allowed_mimetypes = {
                'image/jpeg', 'image/png', 'image/gif', 'image/webp', 
                'image/heic', 'image/heif', 'image/jpg'
            }
            
            if nueva_foto.content_type not in allowed_mimetypes:
                return jsonify({
                    "success": False, 
                    "message": "Formato de imagen no soportado. Por favor, usa JPG, PNG, GIF, WEBP o HEIC."
                }), 400

            try:
                # Buscar la bicicleta actual para borrar la foto anterior
                bicicleta = bicicletas.find_one({"_id": ObjectId(bicicleta_id)})
                foto_id_anterior = bicicleta.get("foto_id") if bicicleta else None

                # Procesar la nueva imagen
                img = Image.open(nueva_foto)
                # Convertir a RGB si es necesario
                if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                    img = background
                
                # Convertir a JPEG para consistencia
                img_io = BytesIO()
                img.save(img_io, 'JPEG', quality=85)
                img_io.seek(0)
                
                # Guardar la nueva foto procesada
                nuevo_foto_id = fs.put(
                    img_io,
                    content_type='image/jpeg',
                    filename=nueva_foto.filename
                )
                update_fields["foto_id"] = nuevo_foto_id

                # Borrar la foto anterior de GridFS
                if foto_id_anterior:
                    try:
                        fs.delete(foto_id_anterior)
                    except Exception as e:
                        print(f"[ERROR] No se pudo borrar la foto anterior: {e}")
            except Exception as e:
                return jsonify({
                    "success": False,
                    "message": f"Error al procesar la imagen: {str(e)}"
                }), 400

    result = bicicletas.update_one({"_id": ObjectId(bicicleta_id)}, {"$set": update_fields})
    if result.modified_count == 1:
        return jsonify({"success": True, "message": "Bicicleta actualizada correctamente."})
    else:
        return jsonify({"success": False, "message": "No se pudo actualizar la bicicleta."}), 404

@app.route("/editar_perfil", methods=["POST"])
def editar_perfil():
    if "email" not in session:
        return jsonify({"success": False, "message": "No has iniciado sesión."}), 401

    usuario_email_actual = session["email"]
    data = request.form

    update_fields = {
        "nombre_dueno": data.get("nombre_dueno"),
        "email": data.get("email"),
        "telefono": data.get("telefono")
    }
    update_fields = {k: v for k, v in update_fields.items() if v is not None and v != ''}

    # Manejar la subida de la foto de perfil
    if 'foto_perfil' in request.files:
        nueva_foto = request.files['foto_perfil']
        if nueva_foto and nueva_foto.filename != '':
            allowed_mimetypes = {'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/jpg'}
            if nueva_foto.content_type not in allowed_mimetypes:
                return jsonify({"success": False, "message": "Formato de imagen no soportado."}), 400

            try:
                usuario = users.find_one({"email": usuario_email_actual})
                foto_id_anterior = usuario.get("foto_id_perfil") if usuario else None

                img = Image.open(nueva_foto)
                if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                    img = background
                
                img_io = BytesIO()
                img.save(img_io, 'JPEG', quality=85)
                img_io.seek(0)
                
                nuevo_foto_id = fs.put(img_io, content_type='image/jpeg', filename=f"perfil_{usuario_email_actual}.jpg")
                update_fields["foto_id_perfil"] = nuevo_foto_id

                if foto_id_anterior:
                    try:
                        fs.delete(ObjectId(foto_id_anterior))
                    except Exception as e:
                        print(f"[ERROR] No se pudo borrar la foto de perfil anterior: {e}")
            except Exception as e:
                return jsonify({"success": False, "message": f"Error al procesar la imagen: {str(e)}"}), 500

    nuevo_email = update_fields.get("email")
    if nuevo_email and nuevo_email.lower() != usuario_email_actual.lower():
        if users.find_one({"email": {"$regex": f"^{nuevo_email}$", "$options": "i"}}):
            return jsonify({"success": False, "message": "El nuevo correo electrónico ya está en uso."}), 400

    if not update_fields:
        return jsonify({"success": True, "message": "No hay campos para actualizar."})

    result = users.update_one({"email": usuario_email_actual}, {"$set": update_fields})

    if result.modified_count > 0:
        if nuevo_email and nuevo_email.lower() != usuario_email_actual.lower():
            session["email"] = nuevo_email
        return jsonify({"success": True, "message": "Perfil actualizado correctamente."})
    elif 'foto_id_perfil' in update_fields:
        return jsonify({"success": True, "message": "Foto de perfil actualizada correctamente."})
    else:
        return jsonify({"success": False, "message": "No se realizaron cambios o el usuario no se encontró."}), 400

@app.route("/borrar_gps/<gps_id>", methods=["POST"])
def borrar_gps(gps_id):
    if not session.get("user") or session.get("role") != "admin":
        return jsonify({"success": False, "message": "No autorizado"}), 401

    # Verifica que el GPS no esté asignado a ninguna bicicleta
    bicicleta_asignada = bicicletas.find_one({"dispositivo_id": gps_id})
    if bicicleta_asignada:
        return jsonify({"success": False, "message": "No puedes eliminar un GPS asignado a una bicicleta."}), 400

    result = db["dispositivos"].delete_one({"dispositivo_id": gps_id})
    if result.deleted_count == 1:
        return jsonify({"success": True, "message": "Dispositivo GPS eliminado correctamente."})
    else:
        return jsonify({"success": False, "message": "No se encontró el dispositivo GPS."}), 404

@app.route("/gps-tracker")
def gps_test():
    """Página de test para el GPS tracker."""
    return send_from_directory('public', 'tracker.html')

# Ejecutar el servidor localmente
if __name__ == "__main__":
    socketio.run(app, host='127.0.0.1', port=5000, debug=True)
