import { useRef, useState, DragEvent, ChangeEvent } from 'react';

const ACCEPTED = '.pdf,.doc,.docx,.png,.jpg,.jpeg';
const ACCEPTED_LABEL = 'PDF, DOC, DOCX, PNG, JPG';
const MAX_MB = 10;

interface FileUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const fileIcon = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return { bg: 'bg-red-50', text: 'text-red-600', label: 'PDF' };
  if (['doc', 'docx'].includes(ext || '')) return { bg: 'bg-blue-50', text: 'text-blue-600', label: 'DOC' };
  return { bg: 'bg-violet-50', text: 'text-violet-600', label: 'IMG' };
};

export default function FileUpload({ file, onChange }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const validate = (f: File): string | null => {
    const ext = '.' + f.name.split('.').pop()?.toLowerCase();
    if (!ACCEPTED.split(',').includes(ext)) return `Unsupported file type. Use ${ACCEPTED_LABEL}.`;
    if (f.size > MAX_MB * 1024 * 1024) return `File must be under ${MAX_MB}MB.`;
    return null;
  };

  const handleFile = (f: File | null) => {
    if (!f) { onChange(null); setError(''); return; }
    const err = validate(f);
    if (err) { setError(err); onChange(null); return; }
    setError('');
    onChange(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0] || null);
  };

  const onSelect = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0] || null);
    e.target.value = '';
  };

  if (file) {
    const icon = fileIcon(file.name);
    return (
      <div className="file-selected">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className={`file-icon-badge ${icon.bg} ${icon.text}`}>{icon.label}</div>
          <div className="min-w-0">
            <p className="font-medium text-gray-800 truncate">{file.name}</p>
            <p className="text-sm text-gray-500">{formatSize(file.size)}</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => inputRef.current?.click()} className="file-action-btn">
            Replace
          </button>
          <button type="button" onClick={() => handleFile(null)} className="file-action-btn text-red-500 hover:bg-red-50">
            Remove
          </button>
        </div>
        <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={onSelect} />
      </div>
    );
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`file-dropzone ${dragging ? 'file-dropzone-active' : ''}`}
      >
        <div className="file-dropzone-icon">
          <svg className="w-8 h-8 text-vault-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 4.5 4.5 0 0 1 4.5 4.5V19.5H6.75Z" />
          </svg>
        </div>
        <p className="text-gray-700 font-medium mt-3">
          <span className="text-vault-600">Click to browse</span> or drag & drop
        </p>
        <p className="text-sm text-gray-400 mt-1">{ACCEPTED_LABEL} · Max {MAX_MB}MB</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {['PDF', 'DOC', 'PNG', 'JPG'].map((t) => (
            <span key={t} className="file-type-chip">{t}</span>
          ))}
        </div>
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={onSelect} required />
    </div>
  );
}
