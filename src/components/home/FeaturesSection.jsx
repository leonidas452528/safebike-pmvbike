
import React from 'react';
import { motion } from 'framer-motion';
import { Code, Palette, BarChart, Zap, Users, Globe } from 'lucide-react';

const FeaturesSection = () => {
  const features = [
    {
      icon: <Palette className="h-10 w-10 text-indigo-500" />,
      title: 'Diseño Creativo',
      description: 'Creamos diseños atractivos y funcionales que reflejan la identidad de tu marca y cautivan a tu audiencia.'
    },
    {
      icon: <Code className="h-10 w-10 text-purple-500" />,
      title: 'Desarrollo Web',
      description: 'Desarrollamos sitios web y aplicaciones a medida con las últimas tecnologías para ofrecer experiencias excepcionales.'
    },
    {
      icon: <BarChart className="h-10 w-10 text-blue-500" />,
      title: 'Marketing Digital',
      description: 'Implementamos estrategias efectivas para aumentar tu visibilidad online y atraer a clientes potenciales.'
    },
    {
      icon: <Zap className="h-10 w-10 text-indigo-500" />,
      title: 'Optimización SEO',
      description: 'Mejoramos el posicionamiento de tu sitio web en los motores de búsqueda para aumentar el tráfico orgánico.'
    },
    {
      icon: <Users className="h-10 w-10 text-purple-500" />,
      title: 'Experiencia de Usuario',
      description: 'Diseñamos interfaces intuitivas y accesibles que mejoran la satisfacción y retención de usuarios.'
    },
    {
      icon: <Globe className="h-10 w-10 text-blue-500" />,
      title: 'Presencia Global',
      description: 'Te ayudamos a expandir tu negocio internacionalmente con estrategias adaptadas a diferentes mercados.'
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
    <section className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Nuestros Servicios</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Ofrecemos soluciones digitales completas para ayudar a tu negocio a crecer y destacar en el mundo digital.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
