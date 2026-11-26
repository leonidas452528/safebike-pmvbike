import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { LogIn, UserPlus, Mail, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // For registration
  const [telefono, setTelefono] = useState(''); // For registration
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback para desarrollo

    if (isLoginView) {
      try {
        const response = await fetch(`${API_BASE_URL}/login`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (data.success) {
          login(data.user);
          toast({
            title: "Inicio de Sesión Exitoso",
            description: `Bienvenido de nuevo, ${data.user.name}!`,
          });
          navigate(data.user.role === 'admin' ? '/admin' : '/profile');
        } else {
          setError(data.message || 'Error al iniciar sesión');
        }
      } catch (err) {
        setError('Error de conexión con el servidor');
      }
    } else {
      // Petición real al backend para registro
      fetch(`${API_BASE_URL}/registro`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre_dueno: name, email, password, telefono }),
      })
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            // Registro exitoso: mostrar mensaje y redirigir al login
            toast({
              title: "Registro Exitoso",
              description: data.message || "¡Usuario registrado con éxito!",
            });
            // Redirigir al usuario a la página de inicio de sesión
            navigate('/login');
          } else {
            // Manejar errores de validación o usuario existente desde el backend
            toast({
              title: "Error de Registro",
              description: data.message || "Error al registrar usuario.",
              variant: "destructive",
            });
          }
        })
        .catch(error => {
          // Capturar errores de red o procesamiento de la respuesta
          console.error("Error en fetch de registro:", error); // Log del error real en consola
          toast({
            title: "Error de Registro",
            description: "Error al conectar con el servidor.", // Mensaje genérico para errores de conexión
            variant: "destructive",
          });
        });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
      <Header />
      <main className="flex-grow flex items-center justify-center pt-24 pb-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="w-full max-w-md shadow-2xl bg-white dark:bg-gray-800">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full w-fit">
                {isLoginView ? <LogIn className="h-8 w-8 text-indigo-600 dark:text-indigo-400" /> : <UserPlus className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />}
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                {isLoginView ? 'Iniciar Sesión' : 'Crear Cuenta'}
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                {isLoginView ? 'Accede a tu cuenta SafeBike.' : 'Únete a SafeBike y protege tu bicicleta.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLoginView && (
                  <div>
                    <Label htmlFor="name">Nombre Completo</Label>
                    <div className="relative mt-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserPlus className="h-5 w-5 text-gray-400" />
                      </div>
                      <Input 
                        id="name" 
                        type="text" 
                        placeholder="Tu Nombre Completo" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required={!isLoginView}
                        className="pl-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="tu@email.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative mt-1">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pl-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
                {!isLoginView && (
                  <>
                    <div>
                      <Label htmlFor="telefono">Número de Teléfono</Label>
                      <div className="relative mt-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6.05-6.05 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                          </svg>
                        </div>
                        <Input 
                          id="telefono" 
                          type="tel"
                          placeholder="Ej: +123 456 7890" 
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          required={!isLoginView}
                          className="pl-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                      </div>
                    </div>
                  </>
                )}
                {error && <div className="text-red-500">{error}</div>}
                <Button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-3">
                  {isLoginView ? 'Ingresar' : 'Registrarse'}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {isLoginView ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
                <Button variant="link" onClick={() => setIsLoginView(!isLoginView)} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300">
                  {isLoginView ? 'Regístrate aquí' : 'Inicia sesión aquí'}
                </Button>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default LoginPage;