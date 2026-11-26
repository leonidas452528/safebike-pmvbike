
import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: 'María García',
      position: 'CEO, Empresa Innovadora',
      image: 'maria-garcia',
      content: 'Trabajar con este equipo ha sido una experiencia excepcional. Entendieron perfectamente nuestras necesidades y entregaron un sitio web que superó todas nuestras expectativas.',
      rating: 5
    },
    {
      name: 'Carlos Rodríguez',
      position: 'Director de Marketing, Tech Solutions',
      image: 'carlos-rodriguez',
      content: 'Gracias a su estrategia de marketing digital, hemos aumentado nuestro tráfico web en un 200% y las conversiones en un 80%. Resultados realmente impresionantes.',
      rating: 5
    },
    {
      name: 'Laura Martínez',
      position: 'Fundadora, Startup Creativa',
      image: 'laura-martinez',
      content: 'Su enfoque en el diseño centrado en el usuario ha transformado completamente la experiencia de nuestros clientes. La tasa de rebote ha disminuido significativamente.',
      rating: 5
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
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
    <section className="py-20 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 opacity-70" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-purple-100 dark:bg-purple-900/20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 opacity-70" />
      </div>

      <div className="container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Lo que dicen nuestros clientes</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Nos enorgullece el impacto positivo que hemos tenido en los negocios de nuestros clientes.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col h-full"
            >
              <div className="flex items-center mb-6">
                <div className="mr-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden">
                    <img  alt={`Foto de ${testimonial.name}`} className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1665113361900-b9720957d41a" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.position}</p>
                </div>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400 mb-6 flex-grow">{testimonial.content}</p>
              
              <div className="flex">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
