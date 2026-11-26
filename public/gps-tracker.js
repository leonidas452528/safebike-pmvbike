// GPS Tracker Script - Para usar directamente en el navegador
// Uso: Incluir este script en cualquier página HTML y llamar a startGpsTracking()

class GpsTracker {
  constructor() {
    this.deviceId = null;
    this.isTracking = false;
    this.intervalId = null;
    this.serverUrl = "https://pmvbike.shop"; // URL fija del servidor
  }

  // Generar ID único del dispositivo
  generateDeviceId() {
    let id = localStorage.getItem('pmvbike_device_id');
    
    if (!id) {
      const userAgent = navigator.userAgent;
      const screenInfo = `${screen.width}x${screen.height}`;
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const fingerprint = `${userAgent}|${screenInfo}|${timezone}`;
      
      let hash = 0;
      for (let i = 0; i < fingerprint.length; i++) {
        const char = fingerprint.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      
      id = `mobile_${Math.abs(hash).toString(36)}`;
      localStorage.setItem('pmvbike_device_id', id);
    }
    
    return id;
  }

  // Registrar dispositivo en el servidor
  async registerDevice() {
    try {
      this.deviceId = this.generateDeviceId();
      
      const response = await fetch(`${this.serverUrl}/registrargps`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-ID': this.deviceId
        }
      });
      
      if (response.ok) {
        console.log('Dispositivo registrado:', this.deviceId);
        return true;
      } else {
        console.error('Error registrando dispositivo');
        return false;
      }
    } catch (error) {
      console.error('Error registrando dispositivo:', error);
      return false;
    }
  }

  // Enviar datos GPS al servidor
  async sendGpsData(latitude, longitude, accuracy) {
    try {
      const response = await fetch(`${this.serverUrl}/datosgps`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-ID': this.deviceId
        },
        body: JSON.stringify({
          latitud: latitude,
          longitud: longitude,
          precision: accuracy,
          timestamp: new Date().toISOString()
        })
      });
      
      if (response.ok) {
        console.log('Datos GPS enviados:', { latitude, longitude, accuracy });
        return true;
      } else {
        console.error('Error enviando datos GPS');
        return false;
      }
    } catch (error) {
      console.error('Error enviando datos GPS:', error);
      return false;
    }
  }

  // Obtener ubicación actual
  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalización no soportada'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          resolve({ latitude, longitude, accuracy });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000
        }
      );
    });
  }

  // Iniciar tracking automático
  async startTracking(intervalSeconds = 30) {
    if (this.isTracking) {
      console.log('El tracking ya está activo');
      return;
    }

    // Registrar dispositivo si no está registrado
    if (!this.deviceId) {
      const registered = await this.registerDevice();
      if (!registered) {
        console.error('No se pudo registrar el dispositivo');
        return;
      }
    }

    this.isTracking = true;
    console.log('Iniciando tracking GPS...');

    // Obtener ubicación inmediata
    try {
      const position = await this.getCurrentPosition();
      await this.sendGpsData(position.latitude, position.longitude, position.accuracy);
    } catch (error) {
      console.error('Error obteniendo ubicación inicial:', error);
    }

    // Configurar intervalo para enviar datos periódicamente
    this.intervalId = setInterval(async () => {
      try {
        const position = await this.getCurrentPosition();
        await this.sendGpsData(position.latitude, position.longitude, position.accuracy);
      } catch (error) {
        console.error('Error en tracking periódico:', error);
      }
    }, intervalSeconds * 1000);

    console.log(`Tracking iniciado - Enviando datos cada ${intervalSeconds} segundos`);
  }

  // Detener tracking
  stopTracking() {
    if (!this.isTracking) {
      console.log('El tracking no está activo');
      return;
    }

    this.isTracking = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    console.log('Tracking detenido');
  }

  // Enviar ubicación una sola vez
  async sendLocationOnce() {
    if (!this.deviceId) {
      const registered = await this.registerDevice();
      if (!registered) {
        console.error('No se pudo registrar el dispositivo');
        return false;
      }
    }

    try {
      const position = await this.getCurrentPosition();
      const success = await this.sendGpsData(position.latitude, position.longitude, position.accuracy);
      // Devolver el objeto de posición en caso de éxito, para que la UI pueda usarlo
      return success ? position : false;
    } catch (error) {
      console.error('Error enviando ubicación:', error);
      return false;
    }
  }

  // Obtener información del dispositivo
  getDeviceInfo() {
    return {
      deviceId: this.deviceId,
      isTracking: this.isTracking,
      serverUrl: this.serverUrl
    };
  }
}

// Crear instancia global
window.gpsTracker = new GpsTracker();

// Función global para iniciar tracking (para uso directo)
window.startGpsTracking = function(intervalSeconds = 30) {
  return window.gpsTracker.startTracking(intervalSeconds);
};

// Función global para detener tracking
window.stopGpsTracking = function() {
  return window.gpsTracker.stopTracking();
};

// Función global para enviar ubicación una vez
window.sendLocationOnce = function() {
  return window.gpsTracker.sendLocationOnce();
};

console.log('GPS Tracker cargado. Usa startGpsTracking() para iniciar el tracking.'); 