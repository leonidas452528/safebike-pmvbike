import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { ShieldCheck, MapPin, Edit3, ArrowRight, Mail, User } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const MotionDiv = motion.div;

const HeroSection = () => (
  <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 flex items-center overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-indigo-950 -z-10" />
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3" />
    </div>
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <MotionDiv
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ staggerChildren: 0.2, duration: 0.5 }}
          className="max-w-xl"
        >
          <motion.h1
            variants={{ hidden: { y: 50, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-gray-900 dark:text-white"
          >
            Protege tu Pasión: <span className="text-gradient">Registra y Rastrea tu Bicicleta</span>
          </motion.h1>
          <motion.p
            variants={{ hidden: { y: 50, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="text-lg text-gray-600 dark:text-gray-300 mb-8"
          >
            SafeBike es la plataforma definitiva para asegurar tu bicicleta. Registra sus detalles, intégrala con GPS y manténla segura.
          </motion.p>
          <motion.div 
            variants={{ hidden: { y: 50, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Button asChild size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white">
              <Link to="/login">
                Registra tu Bicicleta
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-400 dark:hover:bg-indigo-900/30">
              <Link to="/#how-it-works">
                Cómo Funciona
              </Link>
            </Button>
          </motion.div>
        </MotionDiv>
        <MotionDiv
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative"
        >
          <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl aspect-video">
            <img  alt="Ciclista sonriendo con su bicicleta en un entorno urbano moderno" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1700705581278-f6beefd2980a" />
          </div>
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-500/50 rounded-full blur-xl opacity-50" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500/50 rounded-full blur-xl opacity-50" />
        </MotionDiv>
      </div>
    </div>
  </section>
);

const HowItWorksSection = ({ features }) => (
  <section id="how-it-works" className="py-20 scroll-mt-20">
    <div className="container mx-auto px-4">
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">¿Cómo Funciona SafeBike?</h2>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          En tres simples pasos, tu bicicleta estará más segura que nunca.
        </p>
      </MotionDiv>
      <MotionDiv
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {features.map((feature, index) => (
          <MotionDiv
            key={index}
            variants={{ hidden: { y: 50, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 text-center"
          >
            <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-full w-20 h-20 flex items-center justify-center mb-6 mx-auto">
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">{feature.title}</h3>
            <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
          </MotionDiv>
        ))}
      </MotionDiv>
    </div>
  </section>
);

const BenefitsSection = ({ benefits }) => (
  <section id="benefits" className="py-20 bg-indigo-600 text-white scroll-mt-20">
    <div className="container mx-auto px-4">
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Beneficios de Usar SafeBike</h2>
        <p className="text-lg text-indigo-100">
          Descubre por qué SafeBike es la mejor opción para proteger tu inversión y tu tranquilidad.
        </p>
      </MotionDiv>
      <MotionDiv
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-8"
      >
        {benefits.map((benefit, index) => (
          <MotionDiv
            key={index}
            variants={{ hidden: { y: 50, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="flex items-start p-6 bg-indigo-700/50 rounded-lg"
          >
            <ShieldCheck className="h-8 w-8 text-indigo-300 mr-4 shrink-0 mt-1" />
            <p className="text-indigo-50">{benefit}</p>
          </MotionDiv>
        ))}
      </MotionDiv>
    </div>
  </section>
);

const ContactSection = ({ onSubmit }) => (
  <section id="contact-form" className="py-20 scroll-mt-20">
    <div className="container mx-auto px-4">
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Contáctanos</h2>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          ¿Tienes preguntas o necesitas más información? Estamos aquí para ayudarte.
        </p>
      </MotionDiv>
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input type="text" name="name" id="contact-name" required className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white" placeholder="Tu Nombre" />
              </div>
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input type="email" name="email" id="contact-email" required className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white" placeholder="tu@email.com" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Asunto</label>
            <input type="text" name="subject" id="contact-subject" required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white" placeholder="Asunto de tu mensaje" />
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mensaje</label>
            <textarea name="message" id="contact-message" rows="4" required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white" placeholder="Escribe tu mensaje aquí..."></textarea>
          </div>
          <div>
            <Button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-3">
              Enviar Mensaje
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  </section>
);


const LandingPage = () => {
  const { toast } = useToast();

  const features = [
    {
      icon: <Edit3 className="h-10 w-10 text-indigo-500" />,
      title: 'Registro Fácil',
      description: 'Registra tu bicicleta en minutos con todos sus detalles y fotos.',
    },
    {
      icon: <MapPin className="h-10 w-10 text-purple-500" />,
      title: 'Rastreo GPS',
      description: 'Integra dispositivos GPS para localizar tu bicicleta en tiempo real en caso de robo.',
    },
    {
      icon: <ShieldCheck className="h-10 w-10 text-blue-500" />,
      title: 'Reporte de Robos',
      description: 'Reporta tu bicicleta como robada y alerta a la comunidad y autoridades.',
    },
  ];

  const benefits = [
    "Disuade a los ladrones al saber que tu bicicleta está registrada y rastreable.",
    "Aumenta significativamente las posibilidades de recuperar tu bicicleta robada.",
    "Gestiona toda la información de tus bicicletas en un solo lugar.",
    "Accede a un mapa interactivo para ver la última ubicación conocida (con GPS)."
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    toast({
      title: "Mensaje Enviado",
      description: "Gracias por contactarnos. Te responderemos pronto.",
    });
    e.target.reset();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="flex-grow">
        <HeroSection />
        <HowItWorksSection features={features} />
        <BenefitsSection benefits={benefits} />
        <ContactSection onSubmit={handleContactSubmit} />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;