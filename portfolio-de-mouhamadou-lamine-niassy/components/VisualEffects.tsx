import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

const GLYPHS = '01<>#/\\{}*+=';
const scramble = (text: string) => text.split('').map((character) => (
  character === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
)).join('');

export const DecodedText: React.FC<{ text: string; className?: string; duration?: number }> = ({
  text,
  className,
  duration = 1100,
}) => {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => scramble(text));

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(text);
      return;
    }
    let animationFrame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const revealed = Math.floor(progress * text.length);
      setDisplay(text.split('').map((character, index) => (
        index < revealed || character === ' ' ? character : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      )).join(''));
      if (progress < 1) animationFrame = requestAnimationFrame(tick);
      else setDisplay(text);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [text, reduceMotion, duration]);

  return <span className={className} aria-label={text}>{display}</span>;
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export const ParticleNetwork: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let particles: Particle[] = [];
    const mouse = { x: -1000, y: -1000 };
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const count = width < 640 ? 24 : 48;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 1.5 + 0.7,
      }));
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    };
    const handlePointerLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        if (!reduceMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
        }

        particles.slice(index + 1).forEach((other) => {
          const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
          if (distance < 115) {
            context.strokeStyle = `rgba(0,130,124,${(1 - distance / 115) * 0.28})`;
            context.lineWidth = 0.7;
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        });

        const mouseDistance = Math.hypot(particle.x - mouse.x, particle.y - mouse.y);
        if (mouseDistance < 130) {
          context.strokeStyle = `rgba(255,117,24,${(1 - mouseDistance / 130) * 0.35})`;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(mouse.x, mouse.y);
          context.stroke();
        }

        context.fillStyle = index % 7 === 0 ? '#FF7518' : '#66C7C0';
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
      if (!reduceMotion) animationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [reduceMotion]);

  return <canvas ref={canvasRef} className="particle-network" aria-hidden="true" />;
};

export const ProjectorTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--projector-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    ref.current.style.setProperty('--projector-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };

  return (
    <div ref={ref} className={`projector-title ${className}`} onPointerMove={handlePointerMove}>
      <div className="projector-title-glow" aria-hidden="true" />
      <div className="projector-title-content">{children}</div>
    </div>
  );
};

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  start?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  start = 0,
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(start);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    setDisplay(start);
    let animationFrame = 0;
    const startedAt = performance.now();
    const duration = 1400;
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (value - start) * eased));
      if (progress < 1) animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [inView, reduceMotion, value, start]);

  return <span ref={ref} className={className} aria-label={`${value}${suffix}`}>{display}{suffix}</span>;
};

const technologies = [
  'React', 'Angular', 'Laravel', 'Node.js', 'Flutter', 'MySQL', 'MongoDB',
  'ESP32', 'MQTT', 'Docker', 'Git / GitHub', 'Figma',
];

export const TechMarquee: React.FC = () => (
  <div className="tech-marquee" aria-label="Technologies utilisées">
    <div className="tech-marquee-track">
      {[0, 1].map((group) => (
        <div className="tech-marquee-group" key={group} aria-hidden={group === 1 ? true : undefined}>
          {technologies.map((technology) => (
            <span key={technology}>{technology}<i aria-hidden="true">✦</i></span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
