import { btn } from './ui';

export function ImagePicker({ label, value, onChange }: { label: string; value: string; onChange: (dataUrl: string) => void }) {
  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_500_000) {
      window.alert('Please choose an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-ink-700">{label}</span>
      <div className="flex items-center gap-3">
        {value ? <img src={value} alt="" className="h-12 w-20 rounded border border-ink-100 bg-white object-contain" /> : <div className="h-12 w-20 rounded border border-dashed border-ink-200" />}
        <input type="file" accept="image/png,image/jpeg" className="min-w-0 flex-1 text-sm text-ink-500" onChange={(e) => onFile(e.target.files?.[0])} />
        {value ? (
          <button type="button" className={btn.secondary} onClick={() => onChange('')}>
            Remove
          </button>
        ) : null}
      </div>
    </div>
  );
}
