
import React from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { ArrowRight, Code, Palette, BarChart, Zap, Users, Globe, CheckCircle2 } from 'lucide-react';

const ServicesPage = () => {
  const services = [
    {
      id: 'web-design',
      icon: <Palette className="h-12 w-12 text-indigo-500" />,
      title: 'Diseño Web',
      description: 'Creamos diseños atractivos y funcionales que reflejan la identidad de tu marca y cautivan a tu audiencia.',
      features: [
        'Diseño responsivo para todos los dispositivos',
        'Interfaces intuitivas y fáciles de usar',
        'Estética moderna y atractiva',
        'Optimización para conversiones'
      ]
    },
    {
      id: 'development',
      icon: <Code className="h-12 w-12 text-purple-500" />,
      title: 'Desarrollo Web',
      description: 'Desarrollamos sitios web y aplicaciones a medida con las últimas tecnologías para ofrecer experiencias excepcionales.',
      features: [
        'Desarrollo frontend y backend',
        'Aplicaciones web progresivas (PWA)',
        'Integración con APIs y servicios externos',
        'Optimización de rendimiento'
      ]
    },
    {
      id: 'marketing',
      icon: <BarChart className="h-12 w-12 text-blue-500" />,
      title: 'Marketing Digital',
      description: 'Implementamos estrategias efectivas para aumentar tu visibilidad online y atraer a clientes potenciales.',
      features: [
        'SEO (Optimización para motores de búsqueda)',
        'Marketing de contenidos',
        'Publicidad en redes sociales',
        'Email marketing'
      ]
    },
    {
      id: 'consulting',
      icon: <Users className="h-12 w-12 text-indigo-500" />,
      title: 'Consultoría Digital',
      description: 'Ofrecemos asesoramiento estratégico para ayudarte a tomar decisiones informadas sobre tu presencia digital.',
      features: [
        'Análisis de competencia',
        'Estrategia de transformación digital',
        'Optimización de procesos',
        'Análisis de datos y métricas'
      ]
    }
  ];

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
                Nuestros Servicios
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Ofrecemos soluciones digitales completas para ayudar a tu negocio a crecer y destacar en el mundo digital.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-32"
            >
              {services.map((service, index) => (
                <div key={service.id} id={service.id} className="scroll-mt-24">
                  <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${index % 2 === 1 ? 'lg:grid-flow-dense' : ''}`}>
                    <motion.div
                      variants={itemVariants}
                      className={index % 2 === 1 ? 'lg:col-start-2' : ''}
                    >
                      <div className="flex items-center mb-6">
                        <div className="mr-4">
                          {service.icon}
                        </div>
                        <h2 className="text-3xl font-bold">{service.title}</h2>
                      </div>
                      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
                        {service.description}
                      </p>
                      <ul className="space-y-3 mb-8">
                        {service.features.map((feature, i) => (
                          <li key={i} className="flex items-start">
                            <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-0.5 mr-2" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                        Solicitar Información
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      className={`relative ${index % 2 === 1 ? 'lg:col-start-1' : ''}`}
                    >
                      <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
                        <img  alt={`Ilustración de ${service.title}`} className="w-full h-auto" src="https://images.unsplash.com/photo-1602214710513-5cb3f729a809" />
                      </div>
                      
                      {/* Decorative elements */}
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-500 rounded-full blur-xl opacity-50" />
                      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500 rounded-full blur-xl opacity-50" />
                    </motion.div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Process Section */}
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
                Nuestro Proceso
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Seguimos un enfoque estructurado para garantizar resultados excepcionales en cada proyecto.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { number: '01', title: 'Descubrimiento', description: 'Analizamos tus necesidades y objetivos para entender completamente tu proyecto.' },
                { number: '02', title: 'Estrategia', description: 'Desarrollamos un plan detallado para alcanzar tus objetivos de manera efectiva.' },
                { number: '03', title: 'Implementación', description: 'Ejecutamos la estrategia utilizando las mejores prácticas y tecnologías.' },
                { number: '04', title: 'Optimización', description: 'Monitorizamos y refinamos continuamente para maximizar los resultados.' }
              ].map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="text-4xl font-bold text-indigo-500 mb-4">{step.number}</div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 hero-gradient -z-10" />
          
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
            <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-white/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3" />
          </div>

          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-4xl font-bold text-white mb-6"
              >
                ¿Listo para comenzar tu próximo proyecto?
              </motion.h2>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-white/90 mb-8"
              >
                Contáctanos hoy mismo para una consulta gratuita y descubre cómo podemos ayudarte.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-col sm:flex-row justify-center gap-4"
              >
                <Button size="lg" className="bg-white text-indigo-600 hover:bg-gray-100">
                  Solicitar Presupuesto
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                  Ver Portafolio
                </Button>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ServicesPage;
