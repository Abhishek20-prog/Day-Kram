import React, { useRef } from 'react';
import { motion } from 'framer-motion';

type OmittedHTMLProps = 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart';

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, OmittedHTMLProps> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'add';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  loading?: boolean;
}

// All styles via JS objects so Tailwind scanner can't miss them
const styleMap: Record<string, React.CSSProperties> = {
  primary: {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: '#fff',
    boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
    border: 'none',
  },
  secondary: {
    background: '#fff',
    color: '#374151',
    border: '1.5px solid #e5e7eb',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  ghost: {
    background: 'transparent',
    color: '#64748b',
    border: 'none',
  },
  danger: {
    background: 'linear-gradient(135deg, #ef4444 0%, #f43f5e 100%)',
    color: '#fff',
    boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
    border: 'none',
  },
  add: {
    // Special shimmer gradient for "Add Block" / "Add Task"
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%)',
    color: '#fff',
    boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
    border: 'none',
  },
};

const sizeMap: Record<string, React.CSSProperties> = {
  sm: { padding: '7px 14px', fontSize: '12px', borderRadius: '10px', gap: '6px' },
  md: { padding: '10px 20px', fontSize: '14px', borderRadius: '12px', gap: '8px' },
  lg: { padding: '13px 24px', fontSize: '15px', borderRadius: '14px', gap: '10px' },
};

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  loading = false,
  disabled,
  onClick,
  ...props
}: ButtonProps) {
  const rippleRef = useRef<HTMLSpanElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = rippleRef.current;
    if (ripple) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.width = '0px';
      ripple.style.height = '0px';
      ripple.style.opacity = '0.35';
      requestAnimationFrame(() => {
        if (ripple) {
          ripple.style.transition = 'all 0.55s ease-out';
          ripple.style.width = '220px';
          ripple.style.height = '220px';
          ripple.style.marginLeft = '-110px';
          ripple.style.marginTop = '-110px';
          ripple.style.opacity = '0';
        }
      });
    }
    onClick?.(e);
  };

  const isDisabled = disabled || loading;
  const variantKey = variant in styleMap ? variant : 'primary';

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.05, y: -1 }}
      whileTap={isDisabled ? {} : { scale: 0.96, y: 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      onClick={handleClick}
      disabled={isDisabled}
      className={`relative overflow-hidden inline-flex items-center justify-center font-semibold
        cursor-pointer select-none transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-indigo-400/60 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        ${className}`}
      style={{
        ...styleMap[variantKey],
        ...sizeMap[size],
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        letterSpacing: '-0.01em',
      }}
      {...props}
    >
      {/* Shine overlay for "add" variant */}
      {variant === 'add' && (
        <span
          style={{
            position: 'absolute',
            top: 0, left: '-100%',
            width: '60%', height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
            transform: 'skewX(-20deg)',
            animation: 'btn-shine 2.5s ease-in-out infinite',
          }}
        />
      )}

      {/* Ripple */}
      <span
        ref={rippleRef}
        style={{
          position: 'absolute',
          borderRadius: '50%',
          background: 'rgba(255,255,255,1)',
          opacity: 0,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Loading spinner */}
      {loading && (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          style={{
            width: '14px', height: '14px',
            border: '2px solid currentColor',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            display: 'inline-block',
          }}
        />
      )}

      {children}
    </motion.button>
  );
}
