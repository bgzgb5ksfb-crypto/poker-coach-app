export default function Chip({ value, size = 'md' }) {
  const colors = {
    1: '#3b82f6',
    5: '#ef4444',
    10: '#10b981',
    25: '#8b5cf6',
    50: '#f59e0b',
    100: '#1f2937',
    500: '#ec4899',
  };

  const sizes = {
    sm: { width: 28, height: 28, fontSize: 10 },
    md: { width: 36, height: 36, fontSize: 12 },
    lg: { width: 44, height: 44, fontSize: 14 },
  };

  const s = sizes[size];
  const color = colors[value] || '#64748b';

  return (
    <div
      className="chip"
      style={{
        width: s.width,
        height: s.height,
        background: `radial-gradient(circle at 30% 30%, ${color}dd, ${color})`,
        fontSize: s.fontSize,
        border: `3px dashed ${color}88`,
      }}
    >
      {value}
    </div>
  );
}
