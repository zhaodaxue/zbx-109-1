import { useEffect, useState, useRef } from 'react';
import {
  X,
  ClipboardList,
  Volume2,
  CircleDot,
  FileText,
  AlertCircle,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { NoiseLevel, EquipmentStatus } from '@/types';

interface NewInspectionModalProps {
  open: boolean;
  onClose: () => void;
}

const NOISE_OPTIONS: { value: NoiseLevel; color: string }[] = [
  { value: '无', color: 'patina' },
  { value: '轻', color: 'amber' },
  { value: '重', color: 'red' },
];

const STATUS_OPTIONS: { value: EquipmentStatus; color: string }[] = [
  { value: '正常', color: 'patina' },
  { value: '待修', color: 'amber' },
  { value: '停用', color: 'red' },
];

export function NewInspectionModal({ open, onClose }: NewInspectionModalProps) {
  const selectedId = useAppStore((s) => s.selectedEquipmentId);
  const findEquipmentById = useAppStore((s) => s.findEquipmentById);
  const addInspection = useAppStore((s) => s.addInspection);
  const countPendingByEquipment = useAppStore((s) => s.countPendingByEquipment);
  const maxPending = useAppStore((s) => s.MAX_PENDING_PER_EQUIPMENT);

  const [inspectorCode, setInspectorCode] = useState('WX-');
  const [noiseLevel, setNoiseLevel] = useState<NoiseLevel>('无');
  const [status, setStatus] = useState<EquipmentStatus>('正常');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  const equipment = selectedId ? findEquipmentById(selectedId) : undefined;
  const pendingCount = selectedId ? countPendingByEquipment(selectedId) : 0;

  useEffect(() => {
    if (open) {
      setInspectorCode('WX-');
      setNoiseLevel('无');
      setStatus('正常');
      setNote('');
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (error) {
      setShake(true);
      const t = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(t);
    }
  }, [error]);

  if (!open || !equipment) return null;

  const noteRequired = noiseLevel === '重';
  const noteLen = note.trim().length;
  const noteValid = !noteRequired || noteLen >= 20;

  const isDisabled =
    !equipment ||
    equipment.runnable === 0 ||
    !inspectorCode.trim() ||
    submitting ||
    !noteValid;

  const handleSubmit = () => {
    if (isDisabled) return;
    setSubmitting(true);
    setError(null);

    const result = addInspection({
      equipmentId: equipment.id,
      inspectorCode,
      noiseLevel,
      status,
      note,
    });

    setSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      setError(result.error);
    }
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div className="absolute inset-0 bg-industrial-900/70 backdrop-blur-sm animate-fade-in" />

      <div
        className={`relative w-full max-w-xl bg-parchment-50 rounded-lg shadow-2xl border-2 border-industrial-500 animate-slide-up ${
          shake ? 'animate-shake' : ''
        }`}
      >
        <div className="rivet top-2 left-2" />
        <div className="rivet top-2 right-2" />
        <div className="rivet bottom-2 left-2" />
        <div className="rivet bottom-2 right-2" />

        <div className="bg-rust-500 text-parchment-50 px-6 py-4 rounded-t-md flex items-center justify-between border-b-4 border-rust-700">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-6 h-6" />
            <div>
              <h3 className="font-serif font-black text-xl">新建巡检记录</h3>
              <p className="text-xs font-mono opacity-80 tracking-wider">
                铭牌编号：{equipment.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-rust-600 transition-colors"
            title="关闭"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <FormField label="巡检员代号" icon={<User className="w-4 h-4" />} required>
              <input
                type="text"
                value={inspectorCode}
                onChange={(e) => setInspectorCode(e.target.value)}
                placeholder="如：WX-A03"
                className="input-field font-mono"
                maxLength={20}
              />
            </FormField>

            <FormField label="当前待修条数">
              <div className="px-4 py-3 rounded border-2 bg-parchment-100 font-mono text-industrial-600 border-industrial-200">
                <span
                  className={`font-bold ${
                    pendingCount >= maxPending
                      ? 'text-red-600'
                      : pendingCount > 0
                      ? 'text-amber-600'
                      : 'text-patina-600'
                  }`}
                >
                  {pendingCount}
                </span>
                <span className="text-industrial-400"> / {maxPending} 条</span>
                {pendingCount >= maxPending && status === '待修' && (
                  <span className="block text-xs text-red-600 mt-1">
                    已达上限，若提交状态为「待修」将被拒绝
                  </span>
                )}
              </div>
            </FormField>
          </div>

          <FormField label="异响等级" icon={<Volume2 className="w-4 h-4" />} required>
            <div className="grid grid-cols-3 gap-2">
              {NOISE_OPTIONS.map((opt) => {
                const active = noiseLevel === opt.value;
                const colorMap: Record<string, string> = {
                  patina:
                    'border-patina-500 bg-patina-500 text-white shadow-industrial',
                  amber:
                    'border-amber-500 bg-amber-500 text-white shadow-industrial',
                  red: 'border-red-600 bg-red-600 text-white shadow-industrial',
                };
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setNoiseLevel(opt.value)}
                    className={`py-2.5 px-3 rounded font-serif font-bold border-2 transition-all
                      ${
                        active
                          ? colorMap[opt.color]
                          : 'bg-parchment-100 border-industrial-200 text-industrial-500 hover:bg-parchment-200'
                      }`}
                  >
                    {opt.value}
                  </button>
                );
              })}
            </div>
          </FormField>

          <FormField label="设备状态" icon={<CircleDot className="w-4 h-4" />} required>
            <div className="grid grid-cols-3 gap-2 mt-1 mb-5">
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt.value;
                const colorMap: Record<string, string> = {
                  patina:
                    'border-patina-500 bg-patina-500 text-white shadow-industrial',
                  amber:
                    'border-amber-500 bg-amber-500 text-white shadow-industrial',
                  red: 'border-red-600 bg-red-600 text-white shadow-industrial',
                };
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`py-2.5 px-3 rounded font-serif font-bold border-2 transition-all
                      ${
                        active
                          ? colorMap[opt.color]
                          : 'bg-parchment-100 border-industrial-200 text-industrial-500 hover:bg-parchment-200'
                      }`}
                  >
                    {opt.value}
                  </button>
                );
              })}
            </div>
          </FormField>

          <FormField
            label="巡检说明"
            icon={<FileText className="w-4 h-4" />}
            required={noteRequired}
            hint={
              noteRequired ? (
                <span
                  className={`text-xs font-mono ${
                    noteValid ? 'text-patina-600' : 'text-red-600'
                  }`}
                >
                  异响等级为「重」，至少填写 20 字（当前 {noteLen} 字）
                </span>
              ) : (
                <span className="text-xs font-mono text-industrial-400">
                  选填，建议简要描述发现的问题或处理情况
                </span>
              )
            }
          >
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                noteRequired
                  ? '请详细描述异响部位、持续时间、严重程度、可能原因等（至少20字）…'
                  : '如有特殊情况可在此说明…'
              }
              rows={4}
              className={`input-field font-serif text-sm resize-none ${
                noteRequired && !noteValid
                  ? 'border-red-400 ring-2 ring-red-100'
                  : ''
              }`}
              maxLength={500}
            />
          </FormField>

          {error && (
            <div className="mt-4 p-3 rounded bg-red-50 border-2 border-red-300 flex items-start gap-2 animate-shake">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 font-serif leading-relaxed">
                {error}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-parchment-100 border-t-2 border-industrial-200 rounded-b-md flex items-center justify-end gap-3">
          <button onClick={onClose} className="btn-ghost">
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={isDisabled}
            className="btn-rust min-w-[120px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? '提交中…' : '确认提交'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  icon,
  children,
  required,
  hint,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  required?: boolean;
  hint?: React.ReactNode;
}) {
  return (
    <div className="mb-4 last:mb-0">
      <label className="flex items-center gap-1.5 mb-2 text-sm font-serif font-bold text-industrial-600">
        {icon && <span className="text-industrial-400">{icon}</span>}
        {label}
        {required && <span className="text-red-600 font-mono">*</span>}
      </label>
      {children}
      {hint && <div className="mt-1.5">{hint}</div>}
    </div>
  );
}
