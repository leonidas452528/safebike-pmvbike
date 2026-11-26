import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, LogOut, UserCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const baseNavLinks = [
    { name: 'Inicio', path: '/' },
  ];

  const guestNavLinks = [
    ...baseNavLinks,
    { name: 'Iniciar Sesión', path: '/login' },
  ];

  const userNavLinks = [
    ...baseNavLinks,
    { name: 'Mi Perfil', path: '/profile', icon: <UserCircle size={18} className="mr-1" /> },
  ];
  
  const adminNavLinks = [
    ...baseNavLinks,
    { name: 'Dashboard Admin', path: '/admin', icon: <Shield size={18} className="mr-1" /> },
  ];

  let navLinks = guestNavLinks;
  if (user) {
    navLinks = user.role === 'admin' ? adminNavLinks : userNavLinks;
  }


  const headerVariants = {
    initial: { y: -100 },
    animate: { y: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } },
  };

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <motion.header
      variants={headerVariants}
      initial="initial"
      animate="animate"
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled ? 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-md py-3' : 'bg-transparent py-5'
      )}
    >
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="text-2xl font-bold text-gradient"
          >
            SafeBike
          </motion.div>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'font-medium transition-colors hover:text-primary flex items-center',
                location.pathname === link.path ? 'text-primary' : 'text-gray-700 dark:text-gray-200'
              )}
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
          {user ? (
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut size={16} className="mr-2" />
              Cerrar Sesión
            </Button>
          ) : (
            <Button asChild size="sm" className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
              <Link to="/login">Registrarse</Link>
            </Button>
          )}
        </nav>

        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white dark:bg-gray-900 shadow-lg"
        >
          <div className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'py-2 font-medium transition-colors flex items-center',
                  location.pathname === link.path ? 'text-primary' : 'text-gray-700 dark:text-gray-200'
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
            {user ? (
              <Button onClick={handleLogout} variant="outline" className="w-full">
                <LogOut size={16} className="mr-2" />
                Cerrar Sesión
              </Button>
            ) : (
              <Button asChild className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 w-full">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>Registrarse</Link>
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </motion.header>
  );
};

export default Header;