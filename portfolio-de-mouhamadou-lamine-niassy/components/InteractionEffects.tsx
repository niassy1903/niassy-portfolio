import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const CursorEffects: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(finePointer && !reducedMotion);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const spotlight = spotlightRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !spotlight) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = mouseX;
    let ringY = mouseY;
    let spotlightX = mouseX;
    let spotlightY = mouseY;
    let visible = false;
    let animationFrame = 0;

    const render = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      spotlightX += (mouseX - spotlightX) * 0.08;
      spotlightY += (mouseY - spotlightY) * 0.08;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      spotlight.style.transform = `translate3d(${spotlightX}px, ${spotlightY}px, 0) translate(-50%, -50%)`;
      animationFrame = requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        spotlightX = mouseX;
        spotlightY = mouseY;
        visible = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        spotlight.style.opacity = '1';
      }

      const target = event.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>('[data-cursor]');
      const interactive = target?.closest('a, button, [data-cursor]');
      ring.classList.toggle('is-hovering', Boolean(interactive));
      ring.classList.toggle('has-label', Boolean(cursorTarget?.dataset.cursor));
      if (label) label.textContent = cursorTarget?.dataset.cursor ?? '';
    };
    const handlePointerDown = () => ring.classList.add('is-pressed');
    const handlePointerUp = () => ring.classList.remove('is-pressed');
    const handlePointerLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      spotlight.style.opacity = '0';
    };

    document.body.classList.add('custom-cursor-active');
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    animationFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrame);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={spotlightRef} className="cursor-spotlight" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true"><span ref={labelRef} /></div>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  );
};

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const Magnetic: React.FC<MagneticProps> = ({ children, className = '', strength = 0.25 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();

  const handlePointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const handlePointerLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </span>
  );
};

interface TiltProps {
  children: React.ReactElement<any>;
  maxTilt?: number;
}

export const Tilt: React.FC<TiltProps> = ({ children, maxTilt = 5 }) => {
  const reduceMotion = useReducedMotion();
  const originalTransform = useRef('');

  const handlePointerEnter = (event: React.PointerEvent<HTMLElement>) => {
    originalTransform.current = event.currentTarget.style.transform;
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `perspective(900px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg) translateY(-4px)`;
  };
  const handlePointerLeave = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.transform = originalTransform.current;
  };

  return React.cloneElement(children, {
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      children.props.onPointerEnter?.(event);
      handlePointerEnter(event);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      children.props.onPointerMove?.(event);
      handlePointerMove(event);
    },
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
      children.props.onPointerLeave?.(event);
      handlePointerLeave(event);
    },
  });
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const Reveal: React.FC<RevealProps> = ({ children, className, delay = 0, y = 24 }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
};
