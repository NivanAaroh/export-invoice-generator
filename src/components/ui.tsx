import { useState, type ReactNode } from 'react';
import { sanitizeNumber } from '../lib/format';

export const inputCls =
  'w-full rounded-md border border-ink-200 bg-white px-3 py-2.5 text-base text-ink-900 placeholder:text-ink-300 ' +
  'focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50 disabled:text-ink-500';

export function Field({ label, hint, className = '', children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-ink-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink-500">{hint}</span> : null}
    </label>
  );
}

interface InputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  numeric?: boolean;
  type?: string;
  list?: string;
}

export function Input({ label, value, onChange, hint, className, disabled, placeholder, numeric, type = 'text', list }: InputProps) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        className={inputCls}
        type={type}
        list={list}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        inputMode={numeric ? 'decimal' : undefined}
        onChange={(e) => onChange(numeric ? sanitizeNumber(e.target.value) : e.target.value)}
      />
    </Field>
  );
}

export function Area({ label, value, onChange, rows = 3, hint, className, disabled, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string; className?: string; disabled?: boolean; placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <textarea className={inputCls} rows={rows} value={value} disabled={disabled} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Select({ label, value, onChange, options, className, hint }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string; hint?: string;
}) {
  return (
    <Field label={label} className={className} hint={hint}>
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Check({ label, checked, onChange, className = '' }: { label: string; checked: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 text-sm text-ink-700 ${className}`}>
      <input type="checkbox" className="h-5 w-5 rounded border-ink-300 accent-brand-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Section({ title, children, defaultOpen = true, aside }: { title: string; children: ReactNode; defaultOpen?: boolean; aside?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-lg border border-ink-100 bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <button type="button" onClick={() => setOpen(!open)} className="flex flex-1 items-center gap-2 text-left text-base font-semibold text-ink-900" aria-expanded={open}>
          <span className={`inline-block text-ink-500 transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
          {title}
        </button>
        {aside}
      </div>
      {open ? <div className="grid gap-4 border-t border-ink-100 px-4 py-4">{children}</div> : null}
    </section>
  );
}

export const btn = {
  primary:
    'inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink-300',
  secondary:
    'inline-flex items-center justify-center rounded-md border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50',
  danger:
    'inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400 disabled:cursor-not-allowed disabled:opacity-40',
};
