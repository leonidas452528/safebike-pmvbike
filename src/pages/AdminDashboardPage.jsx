import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Users, Bike, MapPin, Trash2, Link2, Unlink2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const MotionDiv = motion.div;

const StatCard = ({ title, value, icon, subtext }) => (
  <Card className="bg-white dark:bg-gray-800 shadow-lg">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-gray-800 dark:text-white">{value}</div>
      {subtext && <p className="text-xs text-gray-500 dark:text-gray-400">{subtext}</p>}
    </CardContent>
  </Card>
);

// Fix para los íconos de Leaflet
if (L && L.Icon && L.Icon.Default) {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
}

// Componente para el mapa de bicicletas con GPS asignado
const BikesWithGpsMap = ({ bikes }) => {
  const bikesWithGPS = bikes.filter(bike => bike.hasGps && bike.lat && bike.lng);
  if (bikesWithGPS.length === 0) {
    return (
      <Card className="w-full h-[400px] flex items-center justify-center mb-8">
        <CardContent className="text-center">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p className="text-lg text-gray-600">No hay bicicletas con GPS activo</p>
        </CardContent>
      </Card>
    );
  }
  const center = bikesWithGPS[0] ? [bikesWithGPS[0].lat, bikesWithGPS[0].lng] : [4.6097, -74.0817];
  return (
    <Card className="w-full h-[400px] mb-8">
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {bikesWithGPS.map((bike) => (
          <Marker key={bike.id} position={[bike.lat, bike.lng]}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold text-lg mb-2">{bike.brand || 'Bicicleta'}</h3>
                {bike.ownerPhotoUrl && (
                  <img 
                    src={bike.ownerPhotoUrl} 
                    alt={`Foto de ${bike.ownerName}`} 
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-gray-300"
                  />
                )}
                <p><strong>Estado:</strong> {bike.estado || 'Desconocido'}</p>
                <p><strong>Dueño:</strong> {bike.ownerName || 'Desconocido'}</p>
                <p><strong>Email:</strong> {bike.userId || 'Desconocido'}</p>
                {bike.ownerPhone && <p><strong>Teléfono:</strong> {bike.ownerPhone}</p>}
                <p className="text-xs mt-2"><strong>Última ubicación:</strong> {bike.lat},{bike.lng}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Card>
  );
};

const BikesTable = ({ bikes, onAssignGps, onUnlinkGps, onDeleteBike, onEditBike }) => (
  <Card className="mb-8 bg-white dark:bg-gray-800 shadow-lg">
    <CardHeader>
      <CardTitle className="text-xl text-gray-800 dark:text-white">Gestión de Bicicletas</CardTitle>
      <CardDescription className="text-gray-500 dark:text-gray-400">Supervisa y administra todas las bicicletas registradas.</CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Chasis (ID)</TableHead>
            <TableHead>Marca</TableHead>
            <TableHead>Teléfono Dueño</TableHead>
            <TableHead>Usuario</TableHead>
            <TableHead>GPS Asignado</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bikes.map((bike) => (
            <TableRow key={bike.chassis}>
              <TableCell>{bike.chassis}</TableCell>
              <TableCell>{bike.brand}</TableCell>
              <TableCell>{bike.ownerPhone || 'No especificado'}</TableCell>
              <TableCell>{bike.userId || 'N/A'}</TableCell>
              <TableCell>{bike.gpsId || 'Ninguno'}</TableCell>
              <TableCell>
                <Badge variant={bike.isStolen ? "destructive" : "secondary"}>
                  {bike.isStolen ? 'Robada' : 'Segura'}
                </Badge>
              </TableCell>
              <TableCell className="space-x-2">
                {bike.gpsId ? (
                  <Button variant="outline" size="sm" onClick={() => onUnlinkGps(bike.id, bike.gpsId)}>
                    <Unlink2 className="mr-1 h-4 w-4" /> Desvincular GPS
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => onAssignGps(bike)}>
                    <Link2 className="mr-1 h-4 w-4" /> Asignar GPS
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={() => onDeleteBike(bike.id)}>
                  <Trash2 className="mr-1 h-4 w-4" /> Borrar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

const GpsDevicesTable = ({ gpsDevices, onDeleteGps }) => (
  <Card className="bg-white dark:bg-gray-800 shadow-lg">
    <CardHeader>
      <CardTitle className="text-xl text-gray-800 dark:text-white">Gestión de Dispositivos GPS</CardTitle>
      <CardDescription className="text-gray-500 dark:text-gray-400">Supervisa el estado de todos los dispositivos GPS.</CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID GPS</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Asignado a Bicicleta (ID)</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {gpsDevices.map((gps) => (
            <TableRow key={gps.id}>
              <TableCell>{gps.id}</TableCell>
              <TableCell>
                <Badge variant={gps.status === 'active' ? 'default' : 'outline'}
                       className={gps.status === 'active' ? 'bg-green-500 text-white' : 'bg-yellow-400 text-black'}>
                  {gps.status === 'active' ? 'Activo' : 'Disponible'}
                </Badge>
              </TableCell>
              <TableCell>{gps.assignedToBikeId || 'Ninguna'}</TableCell>
              <TableCell>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => onDeleteGps(gps.id)}
                  disabled={gps.status === 'active'}
                  title={gps.status === 'active' ? "No puedes eliminar un GPS asignado" : "Eliminar GPS"}
                >
                  <Trash2 className="mr-1 h-4 w-4" /> Eliminar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

const AssignGpsModal = ({ isOpen, onClose, bike, gpsList, onAssign, selectedGps, setSelectedGps }) => {
  if (!isOpen || !bike) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <MotionDiv
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Asignar GPS a Bicicleta</h2>
        <p className="mb-1 text-gray-600 dark:text-gray-300">Bicicleta: <span className="font-semibold">{bike.brand} (ID: {bike.id})</span></p>
        <p className="mb-4 text-gray-600 dark:text-gray-300">GPS Actual: <span className="font-semibold">{bike.gpsId || 'Ninguno'}</span></p>
        
        <div className="space-y-2 mb-6">
          <Label htmlFor="gpsDevice">Seleccionar Dispositivo GPS Disponible</Label>
          <select
            id="gpsDevice"
            value={selectedGps}
            onChange={(e) => setSelectedGps(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="">-- Selecciona un GPS --</option>
            {gpsList.map(gps => (
              <option key={gps.id} value={gps.id}>
                {gps.id} {gps.id === bike.gpsId ? '(Actual)' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={onAssign} className="bg-indigo-600 hover:bg-indigo-700">Asignar GPS</Button>
        </div>
      </MotionDiv>
    </div>
  );
};

const EditBikeModal = ({ isOpen, onClose, bike, onEdit }) => {
  if (!isOpen || !bike) return null;

  const handleEditBike = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('marca_bicicleta', bike.brand);
    formData.append('color', bike.color);
    formData.append('num_chasis', bike.chassis);
    formData.append('detalles', bike.details);
    formData.append('gpsId', bike.gpsId);

    onEdit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Editar Bicicleta</h2>
        <form onSubmit={handleEditBike}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="brand">Marca</Label>
              <Input
                id="brand"
                value={bike.brand}
                onChange={(e) => onEdit({ ...bike, brand: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                value={bike.color}
                onChange={(e) => onEdit({ ...bike, color: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="chassis">Chasis</Label>
              <Input
                id="chassis"
                value={bike.chassis}
                onChange={(e) => onEdit({ ...bike, chassis: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="details">Detalles</Label>
              <Input
                id="details"
                value={bike.details}
                onChange={(e) => onEdit({ ...bike, details: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="gpsId">GPS</Label>
              <Input
                id="gpsId"
                value={bike.gpsId}
                onChange={(e) => onEdit({ ...bike, gpsId: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
              Actualizar Bicicleta
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const AdminDashboardPage = () => {
  const { toast } = useToast();
  const [allBikes, setAllBikes] = useState([]);
  const [gpsDevices, setGpsDevices] = useState([]);
  const [showAssignGpsModal, setShowAssignGpsModal] = useState(false);
  const [bikeToAssignGps, setBikeToAssignGps] = useState(null);
  const [selectedGpsId, setSelectedGpsId] = useState('');
  const [showEditBikeModal, setShowEditBikeModal] = useState(false);
  const [bikeToEdit, setBikeToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stolenBikes, setStolenBikes] = useState([]);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/admin`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Error al obtener datos del dashboard');
      }
      
      const data = await response.json();
      if (data.success) {
        setAllBikes(data.bikes);
        setGpsDevices(data.gpsDevices);
      } else {
        throw new Error(data.message || 'Error al obtener datos');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos del dashboard",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteBike = async (bikeId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta bicicleta?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/borrar_bicicleta/${bikeId}`, {
        method: 'POST',
        credentials: 'include'
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Éxito",
          description: "Bicicleta eliminada correctamente",
        });
        fetchDashboardData(); // Recargar datos
      } else {
        throw new Error(data.message || 'Error al eliminar la bicicleta');
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la bicicleta",
        variant: "destructive",
      });
    }
  };

  const handleDeleteGps = async (gpsId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este dispositivo GPS?')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/borrar_gps/${gpsId}`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        toast({
          title: "Éxito",
          description: "Dispositivo GPS eliminado correctamente",
        });
        fetchDashboardData();
      } else {
        throw new Error(data.message || 'Error al eliminar el GPS');
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el GPS",
        variant: "destructive",
      });
    }
  };

  const handleAssignGpsConfirm = async () => {
    if (!selectedGpsId) {
      toast({
        title: "Error",
        description: "Por favor selecciona un dispositivo GPS",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/asignar_dispositivo/${bikeToAssignGps.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ dispositivo_id: selectedGpsId })
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Éxito",
          description: "GPS asignado correctamente",
        });
        setShowAssignGpsModal(false);
        setSelectedGpsId('');
        fetchDashboardData(); // Recargar datos
      } else {
        throw new Error(data.message || 'Error al asignar el GPS');
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "No se pudo asignar el GPS",
        variant: "destructive",
      });
    }
  };

  const handleUnlinkGps = async (bikeId, gpsIdToUnlink) => {
    if (!window.confirm('¿Estás seguro de que deseas desvincular este GPS?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/desvincular_dispositivo/${bikeId}`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        toast({
          title: "Éxito",
          description: "GPS desvinculado correctamente",
        });
        fetchDashboardData(); // Recargar datos
      } else {
        throw new Error('Error al desvincular el GPS');
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "No se pudo desvincular el GPS",
        variant: "destructive",
      });
    }
  };

  const openAssignGpsModal = (bike) => {
    setBikeToAssignGps(bike);
    setSelectedGpsId(bike.gpsId || '');
    setShowAssignGpsModal(true);
  };

  const availableGpsForModal = gpsDevices.filter(gps => gps.status === 'available' || (bikeToAssignGps && gps.id === bikeToAssignGps.gpsId));

  const handleEditBike = async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/editar_bicicleta/${bikeToEdit.id}`, {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Éxito",
          description: "Bicicleta actualizada correctamente",
        });
        setShowEditBikeModal(false);
        fetchDashboardData(); // Recargar datos
      } else {
        throw new Error(data.message || 'Error al actualizar la bicicleta');
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la bicicleta",
        variant: "destructive",
      });
    }
  };

  const openEditBikeModal = (bike) => {
    setBikeToEdit(bike);
    setShowEditBikeModal(true);
  };

  const fetchStolenBikes = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/bicicletas_robadas`, {
        credentials: 'include'
      });
      const data = await response.json();
      setStolenBikes(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las bicicletas robadas",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchStolenBikes();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
      <Header />
      <main className="flex-grow pt-24 pb-12">
        <div className="container mx-auto px-4">
          <MotionDiv 
            initial={{ opacity: 0, y:20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Panel de Administración</h1>
          </MotionDiv>

          {loading ? (
            <p className="text-center text-gray-600 dark:text-gray-300">Cargando datos del panel...</p>
          ) : (
            <>
              <BikesWithGpsMap bikes={allBikes} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Bicicletas" value={allBikes.length} icon={<Bike className="h-5 w-5 text-indigo-500" />} />
                <StatCard 
                  title="Dispositivos GPS" 
                  value={gpsDevices.length} 
                  icon={<MapPin className="h-5 w-5 text-purple-500" />} 
                  subtext={`${gpsDevices.filter(gps => gps.status === 'available').length} disponibles`} 
                />
                <StatCard title="Bicicletas Robadas" value={allBikes.filter(b => b.isStolen).length} icon={<Users className="h-5 w-5 text-red-500" />} />
              </div>

              <BikesTable 
                bikes={allBikes}
                onAssignGps={openAssignGpsModal}
                onUnlinkGps={handleUnlinkGps}
                onDeleteBike={handleDeleteBike}
                onEditBike={openEditBikeModal}
              />
              <GpsDevicesTable gpsDevices={gpsDevices} onDeleteGps={handleDeleteGps} />
            </>
          )}
        </div>
      </main>

      <AssignGpsModal 
        isOpen={showAssignGpsModal}
        onClose={() => setShowAssignGpsModal(false)}
        bike={bikeToAssignGps}
        gpsList={availableGpsForModal}
        onAssign={handleAssignGpsConfirm}
        selectedGps={selectedGpsId}
        setSelectedGps={setSelectedGpsId}
      />
      <EditBikeModal 
        isOpen={showEditBikeModal}
        onClose={() => setShowEditBikeModal(false)}
        bike={bikeToEdit}
        onEdit={handleEditBike}
      />
      <Footer />
    </div>
  );
};

export default AdminDashboardPage;