import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { PlusCircle, Edit, Trash2, MapPin, ShieldAlert, ShieldCheck, Eye, QrCode } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { io } from 'socket.io-client';

// Fix para los íconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const UserProfilePage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bikes, setBikes] = useState([]);
  const [stolenBikes, setStolenBikes] = useState([]);
  const [showAddBikeModal, setShowAddBikeModal] = useState(false);
  const [showEditBikeModal, setShowEditBikeModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [bikeToEdit, setBikeToEdit] = useState(null);
  const navigate = useNavigate();
  const [recuperadas, setRecuperadas] = useState({}); // Nuevo estado para controlar notificaciones

  // Definir la URL base de la API usando la variable de entorno de Vite
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback para desarrollo

  useEffect(() => {
    fetchProfileData();
    // fetchStolenBikes(); // Ya no es necesario, los datos vienen con el perfil

    // Conectar a SocketIO usando la URL base de la API
    const socket = io(API_BASE_URL, {
      path: '/socket.io',
      transports: ['websocket'],
      // Habilitar la reconexión automática para mantener la conexión en tiempo real
      reconnection: true, // Permitir reconexión
      reconnectionAttempts: Infinity, // Intentar reconectar indefinidamente
      reconnectionDelay: 1000, // Esperar 1 segundo antes del primer intento de reconexión
      reconnectionDelayMax: 5000, // Máximo 5 segundos de espera entre intentos
      timeout: 20000, // Mantener el timeout de conexión
      autoConnect: true, // Conectar automáticamente al inicializar (ya que el if lo maneja)
    });

    // Solo conectar si estamos en una página que necesita actualizaciones en tiempo real
    if (window.location.pathname === '/perfil' || window.location.pathname === '/admin') {
      socket.connect();
    }

    socket.on('connect', () => {
      // Conexión establecida
    });

    socket.on('disconnect', () => {
      // Desconexión establecida
    });

    socket.on('connect_error', (error) => {
      // Error de conexión
    });

    socket.on('ubicacion_actualizada', (data) => {
      console.log('Ubicación actualizada recibida:', data);

      // Controlar notificación de recuperación
      setRecuperadas(prev => {
        const yaRecuperada = prev[data.bike_id];
        if (!data.isStolen && !yaRecuperada) {
          return { ...prev, [data.bike_id]: true };
        }
        if (data.isStolen && yaRecuperada) {
          // Si vuelve a estar robada, resetea el estado
          return { ...prev, [data.bike_id]: false };
        }
        return prev;
      });

      // Actualizar la lista principal de bicicletas
      setBikes(currentBikes => 
        currentBikes.map(bike => {
          if (bike.id === data.bike_id) {
            return { 
              ...bike, 
              isStolen: data.isStolen,
              lat: data.latitud,
              lng: data.longitud,
              last_updated: new Date().toISOString()
            };
          }
          return bike;
        })
      );

      // Actualizar la lista de bicicletas robadas
      setStolenBikes(currentStolenBikes => {
        if (!data.isStolen) {
          // Si la bicicleta ya no está robada, la removemos de la lista
          return currentStolenBikes.filter(bike => bike.id !== data.bike_id);
        }

        // Si está robada, actualizamos o agregamos a la lista
        const existingBikeIndex = currentStolenBikes.findIndex(bike => bike.id === data.bike_id);
        const updatedBike = {
          id: data.bike_id,
          lat: data.latitud,
          lng: data.longitud,
          lugar: data.lugar || 'Última ubicación conocida',
          duenio: data.duenio || 'Desconocido',
          email_dueno: data.email_dueno || 'Desconocido',
          brand: data.brand || 'Desconocido',
          last_updated: new Date().toISOString()
        };

        if (existingBikeIndex >= 0) {
          const newStolenBikes = [...currentStolenBikes];
          newStolenBikes[existingBikeIndex] = updatedBike;
          return newStolenBikes;
        } else {
          return [...currentStolenBikes, updatedBike];
        }
      });

      // Mostrar notificación al usuario
      toast({
        title: data.isStolen ? "Bicicleta Reportada como Robada" : "Bicicleta Recuperada",
        description: `La bicicleta ${data.brand || 'ID: ' + data.bike_id} ha sido ${data.isStolen ? 'reportada como robada' : 'recuperada'}.`,
        variant: data.isStolen ? "destructive" : "default"
      });
    });

    // Limpiar la conexión cuando el componente se desmonte
    return () => {
      if (socket.connected) {
        socket.disconnect();
      }
    };
  }, [navigate, toast]);

  const fetchProfileData = () => {
    setLoading(true);
    fetch(`${API_BASE_URL}/perfil`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    })
      .then(async response => {
        if (response.status === 401) {
          toast({
            title: "Error",
            description: "No has iniciado sesión.",
            variant: "destructive",
          });
          setTimeout(() => navigate('/login'), 1500);
          setLoading(false);
          return;
        }
        const data = await response.json();
        if (data.success) {
          setProfileData(data);
          setBikes(data.registered_bikes);
          setStolenBikes(data.stolen_bikes_map || []); // Usar los datos del perfil
        } else {
          toast({
            title: "Error",
            description: data.message || 'Error al cargar el perfil',
            variant: "destructive",
          });
        }
        setLoading(false);
      })
      .catch(() => {
        toast({
          title: "Error",
          description: "Error al conectar con el servidor",
          variant: "destructive",
        });
        setLoading(false);
      });
  };

  const handleEditProfile = async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/editar_perfil`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Perfil Actualizado", description: data.message });
        setShowEditProfileModal(false);
        fetchProfileData(); // Refresh data
      } else {
        toast({ title: "Error al Actualizar", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error de Conexión", description: "No se pudo conectar al servidor.", variant: "destructive" });
    }
  };

  const saveBikesToLocalStorage = (updatedBikes) => {
    localStorage.setItem('userBikes', JSON.stringify(updatedBikes));
  };

  const handleAddBike = async (formData) => {
    // Validación mínima antes de enviar
    if (!formData.get('marca_bicicleta') || !formData.get('num_chasis') || !formData.get('foto_bicicleta')) {
      toast({ title: "Error", description: "Marca, número de chasis y foto son obligatorios.", variant: "destructive" });
      return;
    }

    // Add owner data from profileData to formData
    if (profileData && profileData.user) {
      formData.set('duenio', profileData.user.name);
      formData.set('email_dueno', profileData.user.email);
      // Get phone number from profileData and add it
      if (profileData.user.phone) { // Assuming 'phone' field exists in user object
        formData.set('telefono_dueno', profileData.user.phone);
      }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/agregar_bicicleta`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Bicicleta Agregada", description: data.message });
        setShowAddBikeModal(false);
        fetchProfileData();
      } else {
        toast({ title: "Error al Agregar Bicicleta", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error al Agregar Bicicleta", description: "Error al conectar con el servidor.", variant: "destructive" });
    }
  };

  const handleEditBike = async (formData) => {
    // Validar que tengamos el ID de la bicicleta a editar
    const bikeId = formData.get('id'); // Asumimos que el componente formulario incluye el ID
    if (!bikeId) {
        toast({ title: "Error", description: "ID de bicicleta no proporcionado.", variant: "destructive" });
        return;
    }
    // Validación mínima antes de enviar (solo chasis y marca al editar son requeridos en este formulario)
     if (!formData.get('marca_bicicleta') || !formData.get('num_chasis')) {
        toast({ title: "Error", description: "Marca y número de chasis son obligatorios.", variant: "destructive" });
        return;
     }

    try {
        const response = await fetch(`${API_BASE_URL}/editar_bicicleta/${bikeId}`, {
          method: 'POST',
          credentials: 'include',
          body: formData
        });
        const data = await response.json();
        if (data.success) {
          toast({ title: "Bicicleta Actualizada", description: data.message });
          setShowEditBikeModal(false);
          setBikeToEdit(null);
          fetchProfileData();
        } else {
          toast({ title: "Error al Actualizar Bicicleta", description: data.message, variant: "destructive" });
        }
      } catch (error) {
        toast({ title: "Error al Actualizar Bicicleta", description: "Error al conectar con el servidor.", variant: "destructive" });
      }
  };

  const handleDeleteBike = async (bikeId) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar esta bicicleta?")) return;
    try {
      const response = await fetch(`${API_BASE_URL}/borrar_bicicleta/${bikeId}`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Bicicleta Eliminada", description: data.message });
        fetchProfileData();
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Error al conectar con el servidor.", variant: "destructive" });
    }
  };

  const toggleStolenStatus = async (bikeId) => {
    const bike = bikes.find(b => b.id === bikeId);
    if (!bike) return;

    const confirmMessage = bike.isStolen 
      ? "¿Estás seguro de que deseas reportar esta bicicleta como recuperada?" 
      : "¿Estás seguro de que deseas reportar esta bicicleta como robada?";

    if (!window.confirm(confirmMessage)) return;

    const endpoint = bike.isStolen 
      ? `${API_BASE_URL}/reportar_recuperacion/${bikeId}` 
      : `${API_BASE_URL}/reportar_robo/${bikeId}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await response.json(); // Assuming backend returns JSON with success/message

      if (data.success) {
        toast({
          title: data.message || (bike.isStolen ? "Bicicleta Recuperada" : "Bicicleta Robada"),
          description: bike.isStolen 
            ? `La bicicleta ${bike.brand} ha sido marcada como recuperada.` 
            : `La bicicleta ${bike.brand} ha sido marcada como robada.`, 
        });
        // Refetch data after successful status change
        fetchProfileData();
      } else {
        toast({ title: "Error", description: data.message || 'Error al cambiar el estado.', variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Error al conectar con el servidor.", variant: "destructive" });
    }
  };
  
  const openEditModal = (bike) => {
    setBikeToEdit({ ...bike });
    setShowEditBikeModal(true);
  };

  const handleDownloadQR = async (bikeId) => {
    console.log("Iniciando descarga de QR para bikeId:", bikeId);
    const qrUrl = `${API_BASE_URL}/ver_qr/${bikeId}`;
    console.log("URL del QR:", qrUrl);
    
    try {
      console.log("Realizando fetch a:", qrUrl);
      const response = await fetch(qrUrl, { 
        credentials: 'include',
        headers: {
          'Accept': 'image/png,application/octet-stream'
        }
      });
      
      console.log("Respuesta recibida:", response.status, response.statusText);
      console.log("Headers de respuesta:", Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        console.error("Error en la respuesta:", response.status, response.statusText);
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      console.log("Convirtiendo respuesta a blob");
      const blob = await response.blob();
      console.log("Blob creado:", blob.type, blob.size);
      
      if (blob.size === 0) {
        throw new Error("El archivo descargado está vacío");
      }
      
      const url = window.URL.createObjectURL(blob);
      console.log("URL del blob creada");

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `qr_bicicleta_${bikeId}.png`);
      document.body.appendChild(link);
      console.log("Link creado y añadido al DOM");
      
      link.click();
      console.log("Click simulado en el link");
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      console.log("Limpieza completada");

    } catch (error) {
      console.error("Error al descargar el QR:", error);
      alert(`Error al descargar el código QR: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500">Error al cargar el perfil</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8 pt-24">
        {loading ? (
          <div className="text-center">Cargando perfil...</div>
        ) : profileData ? (
          <UserProfilePageContent
            profileData={profileData}
            bikes={bikes}
            stolenBikes={stolenBikes}
            onAddBike={() => setShowAddBikeModal(true)}
            onEditBike={openEditModal}
            onDeleteBike={handleDeleteBike}
            onToggleStolen={toggleStolenStatus}
            onDownloadQR={handleDownloadQR}
            openEditModal={openEditModal}
            onEditProfile={() => setShowEditProfileModal(true)}
          />
        ) : (
          <div className="text-center text-red-500">No se pudo cargar la información del perfil.</div>
        )}
      </main>

      {/* MODALES: SIEMPRE FUERA DE <main> */}
      {showAddBikeModal && (
        <AddBikeForm 
          onSubmit={handleAddBike} 
          onCancel={() => setShowAddBikeModal(false)}
        />
      )}

      {showEditBikeModal && bikeToEdit && (
        <EditBikeForm 
          initialData={bikeToEdit} 
          onSubmit={handleEditBike} 
          onCancel={() => setShowEditBikeModal(false)}
        />
      )}

      {showEditProfileModal && profileData && (
        <EditProfileModal
          initialData={profileData.user}
          onSubmit={handleEditProfile}
          onCancel={() => setShowEditProfileModal(false)}
        />
      )}

      <Footer />
    </div>
  );
};

const UserInfo = ({ user, onEdit }) => {
  return (
    <Card className="mb-8 shadow-lg">
      <CardHeader className="flex flex-row justify-between items-center">
        <CardTitle>Información del Usuario</CardTitle>
        <Button onClick={onEdit} variant="outline" size="sm">
          <Edit className="mr-2 h-4 w-4" /> Editar Perfil
        </Button>
      </CardHeader>
      <CardContent className="grid md:grid-cols-3 gap-6 pt-4">
        {/* Columna de datos */}
        <div className="md:col-span-2 space-y-4">
          <div>
            <Label className="text-sm font-medium text-gray-500">Nombre</Label>
            <p className="text-lg font-semibold">{user.name}</p>
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-500">Email</Label>
            <p className="text-lg font-semibold">{user.email}</p>
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-500">Teléfono</Label>
            <p className="text-lg font-semibold">{user.phone || 'No especificado'}</p>
          </div>
        </div>
        {/* Columna de foto */}
        <div className="flex flex-col items-center justify-center space-y-2">
          <Label className="text-sm font-medium text-gray-500">Foto de Perfil</Label>
          <div className="w-32 h-40 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg shadow-inner overflow-hidden">
            {user.photoUrl ? (
              <img src={user.photoUrl} alt="Foto de perfil" className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm text-gray-500 text-center">Sin Foto</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ================================
// Add Bike Form Component
// ================================
const AddBikeForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    brand: '',
    chassis: '',
    color: '',
    details: '',
  });
  const [photoFile, setPhotoFile] = useState(null); // Estado para el archivo de foto

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
      setPhotoFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
      e.preventDefault();
      const data = new FormData();

      // Añadir campos de texto
      Object.keys(formData).forEach(key => {
           let backendFieldName = key;
           if (key === 'brand') backendFieldName = 'marca_bicicleta';
           if (key === 'chassis') backendFieldName = 'num_chasis';
           if (key === 'details') backendFieldName = 'detalles';
           // color y gpsId ya coinciden

           data.set(backendFieldName, formData[key]);
       });

      // Añadir el archivo de foto solo si existe y es requerido al agregar
      if (photoFile) {
          data.set('foto_bicicleta', photoFile);
      } else {
         // Validar que la foto sea obligatoria si no hay archivo seleccionado
         // Esto también se valida en handleAddBike en el padre, pero doble check no hace daño.
         // El input de foto también tiene 'required'.
      }

      onSubmit(data); // Llama a la función onSubmit del padre con el FormData
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Agregar Nueva Bicicleta</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="add-brand">Marca</Label>
            <Input
              id="add-brand"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              placeholder="Ej: Specialized"
              autoComplete="on"
              required
            />
          </div>
          <div>
            <Label htmlFor="add-chassis">Número de Chasis</Label>
            <Input 
              id="add-chassis" 
              name="chassis"
              value={formData.chassis}
              onChange={handleInputChange} 
              placeholder="Ej: SNM123456789"
              autoComplete="on"
              required
            />
          </div>
          <div>
            <Label htmlFor="add-color">Color</Label>
            <Input 
              id="add-color" 
              name="color"
              value={formData.color} 
              onChange={handleInputChange} 
              placeholder="Ej: Rojo/Negro"
              autoComplete="on"
            />
          </div>
          <div>
            <Label htmlFor="add-photo">Foto</Label>
            <Input
              id="add-photo"
              name="foto_bicicleta"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="add-details">Detalles Adicionales</Label>
            <Input 
              id="add-details" 
              name="details"
              value={formData.details} 
              onChange={handleInputChange} 
              placeholder="Ej: Suspensión Fox, frenos Shimano"
              autoComplete="on"
            />
          </div>
          {/* Botones de Cancelar y Guardar */}
          <div className="mt-6 flex justify-end space-x-3">
              <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">Guardar Bicicleta</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ================================
// Edit Bike Form Component
// ================================
const EditBikeForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    brand: initialData.brand || '',
    chassis: initialData.chassis || '',
    color: initialData.color || '',
    details: initialData.details || '',
    gpsId: initialData.gpsId || '',
    // No incluir foto en el estado local, se maneja con el endpoint de edición
  });
  
  // Estado local para manejar una posible nueva foto seleccionada durante la edición
  const [newPhotoFile, setNewPhotoFile] = useState(null);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
      setNewPhotoFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
      e.preventDefault();
      const data = new FormData();

      // Añadir campos de texto desde el estado local
       Object.keys(formData).forEach(key => {
           let backendFieldName = key;
           if (key === 'brand') backendFieldName = 'marca_bicicleta';
           if (key === 'chassis') backendFieldName = 'num_chasis';
           if (key === 'details') backendFieldName = 'detalles';
           // color y gpsId ya coinciden

           data.set(backendFieldName, formData[key]);
       });

      // Añadir el ID de la bicicleta al FormData para el endpoint de edición
      data.set('id', initialData.id); 

      // Si se seleccionó una nueva foto durante la edición, añadirla al FormData
      if (newPhotoFile) {
          data.set('foto_bicicleta', newPhotoFile); // Usar el mismo nombre que en agregar para el backend
      }


      onSubmit(data); // Llama a la función onSubmit del padre con el FormData
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Editar Bicicleta</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="edit-brand">Marca</Label>
            <Input
              id="edit-brand"
              name="brand"
              value={formData.brand}
              onChange={handleInputChange}
              placeholder="Ej: Specialized"
              autoComplete="on"
              required
            />
          </div>
          <div>
            <Label htmlFor="edit-chassis">Número de Chasis</Label>
            <Input 
              id="edit-chassis" 
              name="chassis"
              value={formData.chassis}
              onChange={handleInputChange} 
              placeholder="Ej: SNM123456789"
              autoComplete="on"
              required
            />
          </div>
          <div>
            <Label htmlFor="edit-color">Color</Label>
            <Input 
              id="edit-color" 
              name="color"
              value={formData.color} 
              onChange={handleInputChange} 
              placeholder="Ej: Rojo/Negro"
              autoComplete="on"
            />
          </div>
          {/* Campo de foto en edición: opcional para cambiar la foto existente */}
          <div>
              <Label htmlFor="edit-photo">Cambiar Foto (Opcional)</Label>
              <Input
                id="edit-photo"
                name="foto_bicicleta" 
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                // No requerido en edición
              />
              {newPhotoFile && <p className="text-sm text-gray-500 mt-1">Archivo seleccionado: {newPhotoFile.name}</p>}
          </div>
          <div>
            <Label htmlFor="edit-details">Detalles Adicionales</Label>
            <Input 
              id="edit-details" 
              name="details"
              value={formData.details} 
              onChange={handleInputChange} 
              placeholder="Ej: Suspensión Fox, frenos Shimano"
              autoComplete="on"
            />
          </div>
         
          {/* Botones de Cancelar y Actualizar */}
          <div className="mt-6 flex justify-end space-x-3">
              <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">Actualizar Bicicleta</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const StolenBikesMap = ({ bikes }) => {
  if (!bikes || bikes.length === 0) {
    return (
      <div className="text-center py-10">
        <MapPin className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-500">No hay bicicletas reportadas como robadas.</p>
      </div>
    );
  }

  const validBikes = bikes.filter(bike => bike.lat && bike.lng);

  if (validBikes.length === 0) {
    return (
      <div className="text-center py-10">
        <MapPin className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-500">No hay ubicaciones de GPS para las bicicletas robadas.</p>
      </div>
    );
  }

  const center = [validBikes[0].lat, validBikes[0].lng];

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden shadow-lg">
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {validBikes.map(bike => (
          <Marker key={bike.id} position={[bike.lat, bike.lng]}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold text-lg mb-2">{bike.brand || 'Bicicleta'}</h3>
                {bike.ownerPhotoUrl && (
                  <img 
                    src={bike.ownerPhotoUrl} 
                    alt={`Foto de ${bike.duenio}`} 
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-gray-300"
                  />
                )}
                <p><strong>Dueño:</strong> {bike.duenio || 'Desconocido'}</p>
                <p><strong>Email:</strong> {bike.email_dueno || 'Desconocido'}</p>
                {bike.telefono_dueno && <p><strong>Teléfono:</strong> {bike.telefono_dueno}</p>}
                <p className="text-xs mt-2"><strong>Última ubicación:</strong> {bike.lat},{bike.lng}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

const UserProfilePageContent = ({ profileData, bikes, stolenBikes, onAddBike, onEditBike, onDeleteBike, onToggleStolen, onDownloadQR, openEditModal, onEditProfile }) => {
  const { user } = useAuth();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <h1 className="text-3xl font-bold mb-6">Bienvenido, {profileData.user.name}</h1>
      
      {/* Sección de Información del Usuario */}
      <UserInfo user={profileData.user} onEdit={onEditProfile} />

      {/* Sección de Bicicletas Registradas */}
      <Card className="mb-8 shadow-lg">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Mis Bicicletas Registradas</CardTitle>
          <Button onClick={onAddBike} className="bg-indigo-600 hover:bg-indigo-700">
            <PlusCircle className="mr-2 h-4 w-4" /> Agregar Bicicleta
          </Button>
        </CardHeader>
        <CardContent>
          {bikes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bikes.map((bike) => (
                <motion.div
                  key={bike.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white dark:bg-gray-800">
                    <CardHeader>
                      <div className="w-full h-48 overflow-hidden rounded-t-lg mb-4">
                        <img 
                          src={bike.photo || ''}
                          alt={`Foto de ${bike.brand}`} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <CardTitle className="text-xl text-gray-800 dark:text-white">{bike.brand}</CardTitle>
                      <CardDescription className="text-gray-500 dark:text-gray-400">Chasis: {bike.chassis}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm text-gray-600 dark:text-gray-300"><strong>Color:</strong> {bike.color}</p>
                      {bike.details && <p className="text-sm text-gray-600 dark:text-gray-300"><strong>Detalles:</strong> {bike.details}</p>}
                      {bike.gpsId && <p className="text-sm text-gray-600 dark:text-gray-300"><strong>GPS ID:</strong> {bike.gpsId}</p>}
                    </CardContent>
                    <CardFooter className="flex justify-between gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditModal(bike)}>
                        <Edit className="mr-1 h-4 w-4" /> Editar
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => onDownloadQR(bike.id)} title="Descargar Código QR">
                        <QrCode className="h-4 w-4" />
                      </Button>
                      <Button variant={bike.isStolen ? "secondary" : "destructive"} size="sm" onClick={() => onToggleStolen(bike.id)}>
                        {bike.isStolen ? <ShieldCheck className="mr-1 h-4 w-4" /> : <ShieldAlert className="mr-1 h-4 w-4" />}
                        {bike.isStolen ? 'Recuperada' : 'Robada'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => onDeleteBike(bike.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 dark:text-gray-400 py-8"
            >
              Aún no has registrado ninguna bicicleta. ¡Agrega una para empezar!
            </motion.p>
          )}
        </CardContent>
      </Card>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Mapa de Bicicletas Robadas</h2>
        <StolenBikesMap bikes={stolenBikes} />
      </div>
    </motion.div>
  );
};

const EditProfileModal = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    nombre_dueno: initialData.name || '',
    email: initialData.email || '',
    telefono: initialData.phone || '',
  });
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialData.photoUrl || null);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoPerfil(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('nombre_dueno', formData.nombre_dueno);
    data.append('email', formData.email);
    data.append('telefono', formData.telefono);
    if (fotoPerfil) {
      data.append('foto_perfil', fotoPerfil);
    }
    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Editar Perfil</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
               <div>
                <Label htmlFor="nombre_dueno" className="text-gray-600 dark:text-gray-300">Nombre</Label>
                <Input id="nombre_dueno" name="nombre_dueno" value={formData.nombre_dueno} onChange={handleInputChange} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email" className="text-gray-600 dark:text-gray-300">Email</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="telefono" className="text-gray-600 dark:text-gray-300">Teléfono</Label>
                <Input id="telefono" name="telefono" value={formData.telefono} onChange={handleInputChange} className="mt-1" />
              </div>
            </div>
            <div className="flex flex-col items-center justify-start space-y-2">
                <Label className="text-gray-600 dark:text-gray-300">Foto de Perfil</Label>
                <div className="w-32 h-40 rounded-lg bg-gray-200 dark:bg-gray-700 overflow-hidden mb-2 shadow-inner">
                    {previewUrl ? (
                        <img src={previewUrl} alt="Vista previa" className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <span className="text-sm text-gray-500">Sin Foto</span>
                        </div>
                    )}
                </div>
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                    Cambiar Foto
                </Button>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </div>
          </div>
          <div className="flex justify-end space-x-3 mt-8">
            <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
            <Button type="submit">Guardar Cambios</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default UserProfilePage;