import { MinusIcon, PlusIcon } from './Icons';

interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  label: string;
  disabled?: boolean;
  onChange: (nextValue: number) => void;
}

export function Stepper({
  value,
  min = 1,
  max = 99,
  label,
  disabled = false,
  onChange,
}: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="stepper-btn"
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <MinusIcon width={16} height={16} />
      </button>
      <span className="stepper-val" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="stepper-btn"
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
