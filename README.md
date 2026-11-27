# SafeBike (PMVBike): registro y rastreo GPS de bicicletas

Plataforma web para **registrar bicicletas, rastrearlas por GPS en tiempo real y reportar robos**. Desarrollada como colaboración tecnológica en el trabajo de grado de un oficial de la Policía Nacional (en ese momento alférez).

![SafeBike](docs/capturas/inicio.png)

## Qué hace
- Registro e inicio de sesión de usuarios (contraseñas con bcrypt) y perfil editable.
- Registro de bicicletas con foto, **código QR** de identificación y página pública `/ver_qr/<id>`.
- **Rastreo GPS en tiempo real:** un Arduino con módulo GPS envía su posición por puerto serial (`datos_servidor_gps.py`) al backend, que la retransmite al mapa por **Socket.IO**.
- Historial de ubicaciones por dispositivo y vinculación o desvinculación de rastreadores.
- **Reporte de robo y de recuperación**, más el listado público de bicicletas robadas.
- Panel de administración.

## Tecnologías
| Capa | Stack |
|---|---|
| Frontend | React + Vite, Tailwind CSS, shadcn/ui (Radix), framer-motion, Leaflet |
| Backend | Python, Flask, Flask-SocketIO, eventlet/gevent |
| Datos | MongoDB (pymongo, GridFS para fotos) |
| Hardware | Arduino + GPS, lectura serial con pyserial |
| Despliegue | Docker / docker-compose, Nginx, Gunicorn, PM2 |

## Cómo correrlo
```bash
# Backend (requiere MongoDB en localhost:27017)
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python init_db.py          # crea colecciones e índices
python app.py              # API + Socket.IO

# Frontend
npm install
npm run dev
```
Con Docker: `docker compose up --build`.

Proyecto complementario: [auditoría de calidad de PMVBike](https://github.com/leonidas452528/auditoria-calidad-pmvbike), que mide complejidad, puntos de función, ISO/IEC 25010 y COCOMO 81.

## Mi rol
Desarrollo full-stack: backend Flask y Socket.IO, modelo de datos en MongoDB, frontend React, integración del GPS con Arduino y despliegue.
