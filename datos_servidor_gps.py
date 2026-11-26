import serial
import json
import requests
import serial.tools.list_ports

# Configura el puerto serial y la URL del backend
# SERIAL_PORT_INTERMEDIO = "COM4" # Cambia esto al puerto donde se conecta el Arduino
BAUD_RATE = 9600
BACKEND_URL = "https://pmvbike.shop/datosgps"

def find_arduino_port():
    print("Buscando puerto Arduino...")
    ports = serial.tools.list_ports.comports()
    for p in ports:
        print(f"Puerto detectado: {p.device} - {p.description}")
        if "Arduino" in p.description or "USB Serial Device" in p.description or "CH340" in p.description or "CP210x" in p.description:
            try:
                # Intenta abrir y cerrar el puerto para verificar si es accesible
                ser_test = serial.Serial(p.device, BAUD_RATE, timeout=1)
                ser_test.close()
                print(f"Arduino encontrado en: {p.device}")
                return p.device
            except (serial.SerialException, OSError):
                print(f"No se pudo acceder al puerto {p.device}. Intentando el siguiente...")
    print("No se encontró ningún Arduino conectado. Asegúrate de que esté conectado y los drivers estén instalados.")
    return None

SERIAL_PORT_INTERMEDIO = find_arduino_port()

if SERIAL_PORT_INTERMEDIO is None:
    exit()

try:
    ser = serial.Serial(SERIAL_PORT_INTERMEDIO, BAUD_RATE, timeout=1)
    print(f"Puerto serial {SERIAL_PORT_INTERMEDIO} abierto.")

    ultimo_dispositivo_id = None # Para asociar lat/lon con el ID más reciente

    while True:
        linea = ser.readline().decode('utf-8').strip()
        if linea:
            print(f"Recibido: {linea}")
            
            if linea.startswith("ID:"):
                ultimo_dispositivo_id = linea.split(":")[1]
                print(f"Dispositivo ID detectado: {ultimo_dispositivo_id}")
                
                # Intentar registrar el dispositivo primero
                try:
                    registro_payload = {
                        "id": ultimo_dispositivo_id,
                        "latitud": 0,  # Valores iniciales
                        "longitud": 0
                    }
                    print(f"Intentando registrar dispositivo: {registro_payload}")
                    response = requests.post(BACKEND_URL, json=registro_payload)
                    if response.status_code == 200:
                        print("Dispositivo registrado exitosamente")
                    else:
                        print(f"Error al registrar dispositivo: {response.status_code} - {response.text}")
                except requests.exceptions.RequestException as e:
                    print(f"Error de red al registrar dispositivo: {e}")

            elif linea.startswith("LAT:"):
                try:
                    partes = linea.split(",")
                    latitud_str = partes[0].split(":")[1]
                    longitud_str = partes[1].split(":")[1]
                    latitud = float(latitud_str)
                    longitud = float(longitud_str)

                    if ultimo_dispositivo_id:
                        # Preparar los datos para enviar al backend
                        payload = {
                            "id": ultimo_dispositivo_id,
                            "latitud": latitud,
                            "longitud": longitud
                        }
                        print(f"Enviando datos a backend: {payload}")

                        # Enviar la petición POST al backend
                        try:
                            response = requests.post(BACKEND_URL, json=payload)
                            if response.status_code == 200:
                                print("Datos GPS enviados con éxito.")
                            else:
                                print(f"Error al enviar datos GPS: {response.status_code} - {response.text}")
                        except requests.exceptions.RequestException as e:
                            print(f"Error de red al enviar datos GPS: {e}")
                    else:
                        print("Error: No hay ID de dispositivo disponible para enviar coordenadas")

                except (IndexError, ValueError) as e:
                    print(f"Error al parsear datos GPS: {e}")

except serial.SerialException as e:
    print(f"Error al abrir o leer el puerto serial: {e}")
except KeyboardInterrupt:
    print("Script detenido por el usuario.")
finally:
    if 'ser' in locals() and ser.isOpen():
        ser.close()
