import * as React from 'react';

type GlassSurfaceProps = React.HTMLAttributes<HTMLDivElement> & {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  tint?: 'auto' | string;
  tintOpacity?: number;
  frost?: number;
  refraction?: number;
  depth?: number;
  zoom?: number;
  dispersion?: number;
  shine?: number;
  lightAngle?: number;
  shadow?: number;
  saturation?: number;
  brightness?: number;
  elasticity?: number;
  followPointer?: boolean;
  shape?: string;
};

export function GlassLens({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <span
      className="glass-lens"
      aria-hidden="true"
      style={{ transform: `translateX(${value * 100}%)` }}
      onClick={() => onChange(value)}
    />
  );
}

export function GlassGroup({ children, style, merge }: React.HTMLAttributes<HTMLDivElement> & { merge?: number }) {
  return (
    <div className="glass-group" style={style} data-merge={merge}>
      {children}
    </div>
  );
}

export default function GlassSurface({
  children,
  width = '100%',
  height = 'auto',
  borderRadius = 24,
  tint = 'auto',
  tintOpacity = 0.7,
  frost = 10,
  refraction = 1,
  depth = 20,
  zoom = 1,
  dispersion = 0,
  shine = 1,
  lightAngle = 0,
  shadow = 0.5,
  saturation = 1,
  brightness = 1,
  elasticity = 1,
  followPointer = false,
  shape,
  className = '',
  style,
  ...props
}: GlassSurfaceProps) {
  const surfaceRef = React.useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!followPointer || !surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12 * elasticity;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12 * elasticity;
    surfaceRef.current.style.setProperty('--glass-pointer-x', `${x}px`);
    surfaceRef.current.style.setProperty('--glass-pointer-y', `${y}px`);
  };

  const handlePointerLeave = () => {
    if (!followPointer || !surfaceRef.current) return;
    surfaceRef.current.style.setProperty('--glass-pointer-x', '0px');
    surfaceRef.current.style.setProperty('--glass-pointer-y', '0px');
  };

  const cssVars = {
    '--glass-radius': `${borderRadius}px`,
    '--glass-tint-opacity': tintOpacity,
    '--glass-frost': `${frost}px`,
    '--glass-refraction': refraction,
    '--glass-depth': `${depth}px`,
    '--glass-zoom': zoom,
    '--glass-dispersion': dispersion,
    '--glass-shine': shine,
    '--glass-light-angle': `${lightAngle}deg`,
    '--glass-shadow': shadow,
    '--glass-saturation': saturation,
    '--glass-brightness': brightness,
  } as React.CSSProperties;

  return (
    <div
      ref={surfaceRef}
      className={`glass-surface ${shape ? 'glass-surface-shaped' : ''} ${className}`}
      style={{
        ...cssVars,
        width,
        height,
        ...style,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      {shape && <div className="glass-surface-shape" style={{ maskImage: `url(${shape})`, WebkitMaskImage: `url(${shape})` }} />}
      <div className="glass-surface-content">{children}</div>
    </div>
  );
}
