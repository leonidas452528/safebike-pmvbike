
import React from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CheckCircle2, Users, Award, Clock } from 'lucide-react';

const AboutPage = () => {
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

  const stats = [
    { icon: <Users className="h-8 w-8 text-indigo-500" />, value: '200+', label: 'Clientes Satisfechos' },
    { icon: <Award className="h-8 w-8 text-indigo-500" />, value: '500+', label: 'Proyectos Completados' },
    { icon: <Clock className="h-8 w-8 text-indigo-500" />, value: '10+', label: 'Años de Experiencia' }
  ];

  const values = [
    { title: 'Innovación', description: 'Buscamos constantemente nuevas formas de mejorar y ofrecer soluciones creativas.' },
    { title: 'Calidad', description: 'Nos comprometemos a entregar trabajo de la más alta calidad en cada proyecto.' },
    { title: 'Colaboración', description: 'Trabajamos estrechamente con nuestros clientes para entender sus necesidades.' },
    { title: 'Integridad', description: 'Actuamos con honestidad y transparencia en todas nuestras interacciones.' }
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
                Sobre Nosotros
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Somos un equipo apasionado de profesionales digitales comprometidos con la excelencia y la innovación.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                  <img  alt="Nuestro equipo de trabajo" className="w-full h-auto" src="https://images.unsplash.com/photo-1690191886622-fd8d6cda73bd" />
                  
                  {/* Decorative elements */}
                  <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-500 rounded-full blur-xl opacity-50" />
                  <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-purple-500 rounded-full blur-xl opacity-50" />
                </div>
              </motion.div>

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.h2 
                  variants={itemVariants}
                  className="text-3xl font-bold mb-6"
                >
                  Nuestra Historia
                </motion.h2>
                <motion.p 
                  variants={itemVariants}
                  className="text-gray-600 dark:text-gray-400 mb-6"
                >
                  Fundada en 2015, nuestra empresa nació con la misión de ayudar a negocios de todos los tamaños a prosperar en el mundo digital. Lo que comenzó como un pequeño equipo de apasionados por la tecnología, ha crecido hasta convertirse en una agencia digital completa con un historial probado de éxito.
                </motion.p>
                <motion.p 
                  variants={itemVariants}
                  className="text-gray-600 dark:text-gray-400 mb-8"
                >
                  A lo largo de los años, hemos tenido el privilegio de trabajar con cientos de clientes en diversos sectores, desde startups emergentes hasta empresas establecidas, ayudándoles a transformar su presencia digital y alcanzar sus objetivos de negocio.
                </motion.p>
                
                <motion.div variants={itemVariants}>
                  <h3 className="text-xl font-semibold mb-4">¿Por qué elegirnos?</h3>
                  <ul className="space-y-3">
                    {['Experiencia comprobada', 'Enfoque personalizado', 'Resultados medibles', 'Soporte continuo'].map((item, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-0.5 mr-2" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gray-50 dark:bg-gray-900">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg text-center"
                >
                  <div className="flex justify-center mb-4">
                    {stat.icon}
                  </div>
                  <h3 className="text-3xl font-bold text-indigo-600 mb-2">{stat.value}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-4xl font-bold mb-4"
              >
                Nuestro Equipo
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Contamos con un equipo de profesionales apasionados y talentosos dedicados a ofrecer soluciones excepcionales.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { name: 'Ana Martínez', position: 'CEO & Fundadora', image: 'ana-martinez' },
                { name: 'Miguel López', position: 'Director de Tecnología', image: 'miguel-lopez' },
                { name: 'Elena Sánchez', position: 'Directora de Diseño', image: 'elena-sanchez' }
              ].map((member, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="h-64 overflow-hidden">
                    <img  alt={`Foto de ${member.name}`} className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1613186267015-46dc938f2b8f" />
                  </div>
                  <div className="p-6 text-center">
                    <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{member.position}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Values Section */}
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
                Nuestros Valores
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-lg text-gray-600 dark:text-gray-400"
              >
                Estos principios guían nuestro trabajo y definen nuestra cultura empresarial.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{value.description}</p>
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

export default AboutPage;
