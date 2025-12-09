'use client';

import { motion } from 'framer-motion';

export default function MotionGrid({ children }: { children: React.ReactNode }) {
  // Варианты анимации для контейнера
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1 // Задержка между появлением детей
      }
    }
  };

  // Варианты для каждого элемента
  const item = {
    hidden: { opacity: 0, y: 20 }, // Начинаем ниже и прозрачными
    show: { opacity: 1, y: 0 }     // Всплываем
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12"
    >
      {/* Нам нужно обернуть каждый children в motion.div, но так как children это массив компонентов,
          мы используем пропс motion.div прямо в разметке родителя, 
          но в данном случае проще всего в page.tsx обернуть каждый ProductCard */}
      {children}
    </motion.div>
  );
}

// Отдельный компонент для обертки карточки
export function MotionItem({ children }: { children: React.ReactNode }) {
    return (
        <motion.div 
            variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
            }}
        >
            {children}
        </motion.div>
    )
}