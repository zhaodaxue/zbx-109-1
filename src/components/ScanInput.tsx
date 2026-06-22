import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { ScanLine, Search, X, Tag, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const SAMPLE_IDS = ['GM-1978-001', 'QH-1985-010', 'SM-1992-021', 'GM-1982-002'];

interface ScanInputProps {
  onNotFound?: () => void;
  onFound?: () => void;
}

export function ScanInput({ onNotFound, onFound }: ScanInputProps) {
  const [value, setValue] = useState('');
  const [flashId, setFlashId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const findEquipmentById = useAppStore((s) => s.findEquipmentById);
  const setSelectedEquipmentId = useAppStore((s) => s.setSelectedEquipmentId);
  const setLastError = useAppStore((s) => s.setLastError);
  const selectedEquipmentId = useAppStore((s) => s.selectedEquipmentId);

  useEffect(() => {
    if (selectedEquipmentId && flashId === selectedEquipmentId) {
      const t = setTimeout(() => setFlashId(null), 400);
      return () => clearTimeout(t);
    }
  }, [selectedEquipmentId, flashId]);

  const doSearch = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    const eq = findEquipmentById(trimmed);
    if (eq) {
      setValue(eq.id);
      setSelectedEquipmentId(eq.id);
      setFlashId(eq.id);
      setLastError(null);
      onFound?.();
    } else {
      setSelectedEquipmentId(null);
      setLastError(`未找到铭牌编号「${trimmed}」对应的设备`);
      onNotFound?.();
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doSearch();
    }
  };

  const handleSample = (id: string) => {
    setValue(id);
    const eq = findEquipmentById(id);
    if (eq) {
      setSelectedEquipmentId(eq.id);
      setFlashId(eq.id);
      setLastError(null);
      onFound?.();
    }
  };

  const clear = () => {
    setValue('');
    setSelectedEquipmentId(null);
    setLastError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="card-frame p-6 mb-6">
      <div className="rivet top-2 left-2" />
      <div className="rivet top-2 right-2" />
      <div className="rivet bottom-2 left-2" />
      <div className="rivet bottom-2 right-2" />

      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded bg-rust-100 text-rust-600">
          <ScanLine className="w-5 h-5" />
        </div>
        <h2 className="font-serif font-bold text-lg text-industrial-600">
          扫码 / 输入铭牌编号
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-industrial-300 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKey}
            placeholder="如：GM-1978-001"
            className={`input-field pl-11 pr-10 ${
              flashId ? 'ring-2 ring-patina-400 border-patina-500 animate-blink' : ''
            }`}
            autoFocus
          />
          {value && (
            <button
              onClick={clear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-industrial-100 text-industrial-400 hover:text-industrial-600 transition-colors"
              title="清空"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button onClick={doSearch} className="btn-rust min-w-[120px]">
          <Search className="w-4 h-4" />
          <span>查询设备</span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-industrial-400 font-mono flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> 示例编号：
        </span>
        {SAMPLE_IDS.map((id) => (
          <button
            key={id}
            onClick={() => handleSample(id)}
            className="px-2.5 py-1 rounded-full text-xs font-mono border border-industrial-200
                       bg-parchment-100 text-industrial-500
                       hover:border-rust-300 hover:bg-rust-50 hover:text-rust-600
                       transition-colors active:scale-95"
          >
            {id}
          </button>
        ))}
      </div>
    </div>
  );
}
