
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const ContactPage = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      toast({
        title: "Mensaje enviado",
        description: "Hemos recibido tu mensaje. Te contactaremos pronto.",
        duration: 5000,
      });
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
      setIsSubmitting(false);
    }, 1500);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15
      }
    }
  };

  const contactInfo = [
    { icon: <Mail className="h-6 w-6 text-indigo-500" />, title: 'Email', content: 'info@misitio.com' },
    { icon: <Phone className="h-6 w-6 text-indigo-500" />, title: 'Teléfono', content: '+1 (555) 123-4567' },
    { icon: <MapPin className="h-6 w-6 text-indigo-500" />, title: 'Dirección', content: 'Calle Principal 123, Ciudad, País' }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="pt-32 pb-20 relative overflow-hidden">
          {/* Background decorations */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
            <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 opacity-70" />
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-purple-100 dark:bg-purple-900/20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 opacity-70" />
          </div>

          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold mb-6"
              >
                Contáctanos
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Estamos aquí para responder a tus preguntas y ayudarte con tus proyectos digitales.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Form */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg"
              >
                <motion.h2 variants={itemVariants} className="text-2xl font-bold mb-6">Envíanos un mensaje</motion.h2>
                <form onSubmit={handleSubmit}>
                  <motion.div variants={itemVariants} className="mb-6">
                    <label htmlFor="name" className="block text-sm font-medium mb-2">Nombre</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    />
                  </motion.div>
                  
                  <motion.div variants={itemVariants} className="mb-6">
                    <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    />
                  </motion.div>
                  
                  <motion.div variants={itemVariants} className="mb-6">
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">Asunto</label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    />
                  </motion.div>
                  
                  <motion.div variants={itemVariants} className="mb-6">
                    <label htmlFor="message" className="block text-sm font-medium mb-2">Mensaje</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows="5"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                    ></textarea>
                  </motion.div>
                  
                  <motion.div variants={itemVariants}>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    >
                      {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
                      <Send className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </form>
              </motion.div>

              {/* Contact Information */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col justify-between"
              >
                <div>
                  <motion.h2 variants={itemVariants} className="text-2xl font-bold mb-6">Información de Contacto</motion.h2>
                  <motion.p variants={itemVariants} className="text-gray-600 dark:text-gray-400 mb-8">
                    Puedes contactarnos directamente utilizando la siguiente información o completando el formulario.
                  </motion.p>
                  
                  <div className="space-y-6">
                    {contactInfo.map((item, index) => (
                      <motion.div
                        key={index}
                        variants={itemVariants}
                        className="flex items-start"
                      >
                        <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-full p-3 mr-4">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-medium">{item.title}</h3>
                          <p className="text-gray-600 dark:text-gray-400">{item.content}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <motion.div 
                  variants={itemVariants}
                  className="mt-12 rounded-xl overflow-hidden shadow-lg h-64 lg:h-80"
                >
                  <img  alt="Mapa de ubicación de la oficina" className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1543879577-cf081a601d17" />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-4xl font-bold mb-4"
              >
                Preguntas Frecuentes
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Respuestas a las preguntas más comunes sobre nuestros servicios.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {[
                { 
                  question: '¿Cuánto tiempo toma completar un proyecto?', 
                  answer: 'El tiempo de desarrollo varía según la complejidad del proyecto. Un sitio web básico puede tomar 2-4 semanas, mientras que proyectos más complejos pueden requerir 2-3 meses o más.' 
                },
                { 
                  question: '¿Cuáles son sus tarifas?', 
                  answer: 'Nuestras tarifas varían según el alcance y los requisitos específicos de cada proyecto. Ofrecemos presupuestos personalizados después de entender completamente tus necesidades.' 
                },
                { 
                  question: '¿Ofrecen mantenimiento después del lanzamiento?', 
                  answer: 'Sí, ofrecemos planes de mantenimiento continuo para asegurar que tu sitio web permanezca actualizado, seguro y funcionando correctamente.' 
                },
                { 
                  question: '¿Trabajan con clientes internacionales?', 
                  answer: 'Absolutamente. Trabajamos con clientes de todo el mundo y tenemos experiencia en la gestión de proyectos a distancia con comunicación efectiva.' 
                }
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg"
                >
                  <h3 className="text-lg font-semibold mb-3">{faq.question}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
