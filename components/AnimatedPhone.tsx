'use client';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Music, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const screenshots = [
  { title: 'Home', image: '/ss-home.jpeg' },
  { title: 'Now Playing', image: '/ss-player.jpeg' },
  { title: 'Lyrics', image: '/ss-lyrics.jpeg' },
  { title: 'Discovery', image: '/ss-search.jpeg' },
  { title: 'About', image: '/ss-about.jpeg' }
];

export default function AnimatedPhone() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useTransform(x, [-120, 120], [16, -16]);
  const rotateX = useTransform(y, [-120, 120], [-14, 14]);

  const screenItems = useMemo(
    () => screenshots.map((item) => ({ ...item, id: item.title })),
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [carouselWidth, setCarouselWidth] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % screenItems.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [screenItems.length]);

  useEffect(() => {
    if (!carouselRef.current) return;
    const updateWidth = () => {
      setCarouselWidth(carouselRef.current?.offsetWidth ?? 0);
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);

    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleDragEnd = (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
    const threshold = carouselWidth * 0.2;

    if (info.offset.x < -threshold && activeIndex < screenItems.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else if (info.offset.x > threshold && activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
    }
  };

  return (
    <motion.div
      className="relative flex h-[520px] w-full max-w-[260px] flex-col rounded-[32px] border-[4px] border-white/10 bg-black shadow-glow sm:h-[560px]"
      style={{ rotateX, rotateY }}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - box.left - box.width / 2);
        y.set(event.clientY - box.top - box.height / 2);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}>

      <div ref={carouselRef} className="relative flex-1 overflow-hidden rounded-[28px] bg-black">
        {/* Pagination Dots */}
        <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2 z-20">
          {screenItems.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-6 bg-primary' : 'w-1.5 bg-white/20'}`}
            />
          ))}
        </div>

        <motion.div
          className="relative flex h-full"
          drag="x"
          dragConstraints={{ left: -(screenItems.length - 1) * carouselWidth, right: 0 }}
          dragElastic={0.16}
          onDragEnd={handleDragEnd}
          animate={{ x: -activeIndex * carouselWidth }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
          {screenItems.map((screen) => (
            <div key={screen.id} className="min-w-full flex-shrink-0">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full w-full"
              >
                <img
                  src={screen.image}
                  alt={screen.title}
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
