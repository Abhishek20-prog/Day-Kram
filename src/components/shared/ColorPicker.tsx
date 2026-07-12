import { BLOCK_COLORS } from '../../utils/colorPalette';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {BLOCK_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={`
            w-8 h-8 rounded-lg cursor-pointer transition-all duration-200
            hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900
            ${value === color ? 'ring-2 ring-offset-2 dark:ring-offset-slate-900 scale-110' : ''}
          `}
          style={
            {
              backgroundColor: color,
              '--tw-ring-color': color,
            } as React.CSSProperties
          }
          aria-label={`Select color ${color}`}
        />
      ))}
    </div>
  );
}
