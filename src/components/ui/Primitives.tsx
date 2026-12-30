import React, { useEffect, useId, useRef } from 'react';
import { ArrowRight, ChevronDown, Loader2, Minus, Plus, X } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* BUTTON                                                                     */
/* -------------------------------------------------------------------------- */

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'teal-outline'
    | 'dark-outline'
    | 'text-arrow';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const isDisabled = disabled || loading;

  const base =
    'group inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 text-base font-medium transition-all duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'rounded-full bg-[var(--forest)] px-6 py-2.5 text-[#FFFFFF] hover:bg-[var(--forest-hover)] active:bg-[var(--forest-pressed)]',
    secondary:
      'rounded-full border border-[var(--ink)]/25 bg-transparent px-6 py-2.5 text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]',
    'teal-outline':
      'rounded-full border border-[var(--forest)] bg-transparent px-5 py-2 text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[#FFFFFF]',
    'dark-outline':
      'rounded-full border border-[#F6F1E8]/60 bg-transparent px-6 py-2.5 text-[#F6F1E8] hover:bg-[#F6F1E8] hover:text-[#1A1A1A]',
    'text-arrow':
      'rounded-full px-1 py-2 text-[var(--ink)] underline decoration-transparent underline-offset-4 hover:text-[var(--forest)] hover:decoration-[var(--forest)]',
  };

  return (
    <button
      disabled={isDisabled}
      className={`${base} ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
      {variant === 'text-arrow' && !loading && (
        <ArrowRight
          className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden="true"
        />
      )}
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* CHIP & CHIP GROUP                                                          */
/* -------------------------------------------------------------------------- */

interface ChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  roleType?: 'radio' | 'checkbox';
  disabled?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected,
  onClick,
  roleType = 'radio',
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role={roleType}
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[42px] items-center justify-center rounded-full border px-4 py-1.5 text-base font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.98] disabled:opacity-45 ${
        selected
          ? 'border-[var(--teal)] bg-[var(--teal-wash)] text-[var(--teal)]'
          : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--ink)]/35 hover:text-[var(--ink)]'
      }`}
    >
      {label}
    </button>
  );
};

interface ChipGroupProps {
  label: string;
  options: readonly string[];
  value: string | string[];
  onChange: (next: string | string[]) => void;
  multi?: boolean;
}

export const ChipGroup: React.FC<ChipGroupProps> = ({
  label,
  options,
  value,
  onChange,
  multi = false,
}) => {
  const selectedArray = Array.isArray(value) ? value : [value];

  const handleToggle = (opt: string) => {
    if (!multi) {
      onChange(opt);
      return;
    }
    if (selectedArray.includes(opt)) {
      onChange(selectedArray.filter((item) => item !== opt));
    } else {
      onChange([...selectedArray, opt]);
    }
  };

  return (
    <div
      role={multi ? 'group' : 'radiogroup'}
      aria-label={label}
      className="flex flex-wrap gap-2"
    >
      {options.map((opt) => (
        <Chip
          key={opt}
          label={opt}
          selected={selectedArray.includes(opt)}
          roleType={multi ? 'checkbox' : 'radio'}
          onClick={() => handleToggle(opt)}
        />
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* INPUT & SELECT FIELD                                                       */
/* -------------------------------------------------------------------------- */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-err` : undefined;

  return (
    <div className={className}>
      <label
        htmlFor={fieldId}
        className="block text-base font-medium text-[var(--ink)]"
      >
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={`mt-1.5 min-h-[46px] w-full rounded-[2px] border bg-[var(--surface-warm)] px-3.5 py-2.5 text-base text-[var(--ink)] transition-colors placeholder:text-[var(--warm-grey)] disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? 'border-red-700'
            : 'border-[var(--hairline)] hover:border-[var(--ink)]/30'
        }`}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-base text-[var(--ink-2)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-base text-red-800">
          {error}
        </p>
      )}
    </div>
  );
};

interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly { value: string; label: string }[];
  error?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;

  return (
    <div className={className}>
      <label
        htmlFor={fieldId}
        className="block text-base font-medium text-[var(--ink)]"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={fieldId}
          aria-invalid={Boolean(error)}
          className="min-h-[46px] w-full appearance-none rounded-[2px] border border-[var(--hairline)] bg-[var(--surface-warm)] py-2.5 pl-3.5 pr-10 text-base text-[var(--ink)] transition-colors hover:border-[var(--ink)]/30 disabled:cursor-not-allowed disabled:opacity-55"
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-2)]"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-base text-red-800">
          {error}
        </p>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* STEPPER (ADULTS / CHILDREN)                                                */
/* -------------------------------------------------------------------------- */

interface StepperProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

export const Stepper: React.FC<StepperProps> = ({
  label,
  value,
  min = 0,
  max = 20,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--hairline)] bg-[var(--surface-warm)] px-3.5 py-2">
      <span className="text-base font-medium text-[var(--ink)]">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--teal)] hover:text-[var(--teal)] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="min-w-[2ch] text-center text-base font-semibold tabular-nums text-[var(--ink)]">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--teal)] hover:text-[var(--teal)] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* BADGE (SAMPLE / VERIFIED / EXTRAS)                                         */
/* -------------------------------------------------------------------------- */

interface BadgeProps {
  tone: 'sample' | 'verified' | 'extras';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone, children }) => {
  const styles =
    tone === 'verified'
      ? 'text-[var(--teal)]'
      : tone === 'extras'
      ? 'text-[var(--forest)]'
      : 'text-[var(--ink-2)]';

  return (
    <span className={`inline-flex items-center text-base font-medium whitespace-nowrap ${styles}`}>
      {children}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* ARIA TABS                                                                  */
/* -------------------------------------------------------------------------- */

export interface TabDefinition<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  ariaLabel: string;
  tabs: TabDefinition<T>[];
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'segmented';
}

export function Tabs<T extends string>({
  ariaLabel,
  tabs,
  activeId,
  onChange,
  variant = 'underline',
}: TabsProps<T>) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + delta + tabs.length) % tabs.length;
    onChange(tabs[nextIdx].id);
    btnRefs.current[nextIdx]?.focus();
  };

  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex rounded-full border border-[var(--hairline)] bg-[var(--surface)] p-1"
      >
        {tabs.map((tab, idx) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`min-h-[42px] rounded-full px-5 py-2 text-base font-medium whitespace-nowrap transition-colors duration-150 ${
                selected
                  ? 'bg-[var(--forest)] text-[#FFFFFF]'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex gap-1 overflow-x-auto border-b border-[var(--hairline)]"
    >
      {tabs.map((tab, idx) => {
        const selected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`shrink-0 border-b-2 px-3.5 py-2.5 text-base font-medium whitespace-nowrap transition-colors duration-150 ${
              selected
                ? 'border-[var(--teal)] text-[var(--teal)]'
                : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ACCORDION                                                                  */
/* -------------------------------------------------------------------------- */

export interface AccordionItemData {
  id: string;
  eyebrow?: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  defaultOpenId,
}) => {
  const [openId, setOpenId] = React.useState<string>(
    defaultOpenId ?? items[0]?.id ?? ''
  );

  return (
    <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-3.5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? '' : item.id)}
              className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left"
            >
              <div>
                {item.eyebrow && (
                  <span className="mr-2 font-semibold text-[var(--teal)] tabular-nums">
                    {item.eyebrow}
                  </span>
                )}
                <span className="font-serif text-lg font-medium text-[var(--ink)]">
                  {item.title}
                </span>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--teal)] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="mt-2.5 text-base leading-relaxed text-[var(--ink-2)]">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* PROGRESS STEPS                                                             */
/* -------------------------------------------------------------------------- */

interface ProgressStepsProps {
  steps: string[];
  currentStep: number;
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({
  steps,
  currentStep,
}) => {
  const percent = Math.round((currentStep / steps.length) * 100);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-base text-[var(--ink-2)]">
        <span>
          Step {currentStep} of {steps.length} —{' '}
          <strong className="font-medium text-[var(--ink)]">
            {steps[currentStep - 1]}
          </strong>
        </span>
        <span className="tabular-nums font-semibold text-[var(--teal)]">
          {percent}%
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--sand)]">
        <div
          className="h-full rounded-full bg-[var(--teal)] transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MODAL                                                                      */
/* -------------------------------------------------------------------------- */

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fd-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/55 p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="max-h-[86vh] w-full max-w-xl overflow-y-auto rounded-[2px] border border-[var(--hairline)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            {subtitle && (
              <p className="text-base text-[var(--teal)]">{subtitle}</p>
            )}
            <h2
              id="fd-modal-title"
              className="font-serif text-2xl font-normal text-[var(--ink)]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TOAST                                                                      */
/* -------------------------------------------------------------------------- */

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-3 rounded-[2px] border border-[var(--hairline)] bg-[#1A1A1A] px-4 py-3 text-base text-[#F6F1E8] shadow-xl md:bottom-6"
    >
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#F6F1E8]/80 hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};
