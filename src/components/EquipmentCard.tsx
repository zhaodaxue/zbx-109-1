import { useMemo } from 'react';
import {
  Calendar,
  Gauge,
  Power,
  PowerOff,
  PlusCircle,
  AlertTriangle,
  FileText,
  Tag,
  Layers,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime } from '@/utils';
import type { Equipment, Inspection } from '@/types';

interface EquipmentCardProps {
  onAddInspection: () => void;
}

export function EquipmentCard({ onAddInspection }: EquipmentCardProps) {
  const selectedId = useAppStore((s) => s.selectedEquipmentId);
  const equipments = useAppStore((s) => s.equipments);
  const inspections = useAppStore((s) => s.inspections);
  const maxPending = useAppStore((s) => s.MAX_PENDING_PER_EQUIPMENT);

  const equipment: Equipment | undefined = useMemo(() => {
    if (!selectedId) return undefined;
    const trimmed = selectedId.trim().toUpperCase();
    return equipments.find(
      (e) => e.id.toUpperCase() === trimmed || e.id === selectedId.trim()
    );
  }, [selectedId, equipments]);

  const equipmentInspections = useMemo(() => {
    if (!equipment) return [] as Inspection[];
    return inspections
      .filter((i) => i.equipmentId === equipment.id)
      .sort((a, b) => b.inspectTime.localeCompare(a.inspectTime));
  }, [equipment, inspections]);

  const pendingCount = useMemo(() => {
    if (!equipment) return 0;
    return inspections.filter(
      (i) => i.equipmentId === equipment.id && i.status === '待修'
    ).length;
  }, [equipment, inspections]);

  if (!selectedId) {
    return (
      <div className="card-frame p-8 text-center animate-fade-in">
        <div className="rivet top-2 left-2" />
        <div className="rivet top-2 right-2" />
        <div className="rivet bottom-2 left-2" />
        <div className="rivet bottom-2 right-2" />
        <div className="mx-auto w-16 h-16 rounded-full bg-parchment-200 flex items-center justify-center mb-4">
          <Tag className="w-8 h-8 text-industrial-300" />
        </div>
        <p className="font-serif text-industrial-400 text-lg mb-1">
          暂无选中设备
        </p>
        <p className="text-sm text-industrial-300 font-mono">
          请在上方输入铭牌编号进行查询
        </p>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="card-frame p-8 text-center border-amber-500 bg-amber-50 animate-fade-in">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <p className="font-serif text-amber-700 text-lg">设备不存在</p>
      </div>
    );
  }

  const isRunnable = equipment.runnable === 1;
  const pendingReached = pendingCount >= maxPending;

  return (
    <div
      className={`card-frame animate-slide-up transition-all duration-300 ${
        !isRunnable ? 'grayscale opacity-60' : ''
      }`}
    >
      <div className="rivet top-2 left-2" />
      <div className="rivet top-2 right-2" />
      <div className="rivet bottom-2 left-2" />
      <div className="rivet bottom-2 right-2" />

      <div className="bg-brass-plate px-6 py-3 border-b-2 border-brass-500 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Tag className="w-5 h-5 text-industrial-800" />
          <span className="font-mono font-bold text-industrial-800 text-lg tracking-wider text-shadow-stamp">
            {equipment.id}
          </span>
        </div>
        <span
          className={`badge ${
            isRunnable
              ? 'bg-patina-500 text-white'
              : 'bg-industrial-400 text-parchment-50'
          }`}
        >
          {isRunnable ? (
            <>
              <Power className="w-3 h-3" /> 可运行
            </>
          ) : (
            <>
              <PowerOff className="w-3 h-3" /> 已停用
            </>
          )}
        </span>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 mb-5">
          <InfoCell
            icon={<Layers className="w-4 h-4" />}
            label="机组名称"
            value={equipment.unitName}
            valueClass="font-serif font-bold"
          />
          <InfoCell
            icon={<Calendar className="w-4 h-4" />}
            label="出厂年份"
            value={`${equipment.factoryYear} 年`}
            valueClass="font-mono font-semibold"
          />
          <InfoCell
            icon={<Gauge className="w-4 h-4" />}
            label="额定转速"
            value={`${equipment.ratedSpeed} r/min`}
            valueClass="font-mono font-semibold"
          />
          <InfoCell
            icon={<FileText className="w-4 h-4" />}
            label="待修条数"
            value={`${pendingCount} / ${maxPending}`}
            valueClass={`font-mono font-bold ${
              pendingReached ? 'text-red-600' : pendingCount > 0 ? 'text-amber-600' : ''
            }`}
          />
        </div>

        <button
          onClick={onAddInspection}
          disabled={!isRunnable}
          title={
            !isRunnable
              ? '设备不可运行，禁止新建巡检'
              : pendingReached
              ? '该设备待修记录已达上限'
              : '新建巡检记录'
          }
          className="btn-rust w-full py-3"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="font-serif">新建巡检记录</span>
        </button>

        {equipmentInspections.length > 0 && (
          <div className="mt-6">
            <h3 className="font-serif font-bold text-industrial-600 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              该设备最近巡检记录
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin pr-1">
              {equipmentInspections.slice(0, 5).map((it) => (
                <div
                  key={it.id}
                  className="border-l-4 bg-parchment-100 px-3 py-2 rounded-r text-sm border-industrial-200"
                  style={{
                    borderLeftColor:
                      it.status === '待修'
                        ? '#D97706'
                        : it.status === '停用'
                        ? '#B91C1C'
                        : '#4A6741',
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs text-industrial-400">
                      {formatDateTime(it.inspectTime)}
                    </span>
                    <span className="font-mono text-xs font-semibold">
                      {it.inspectorCode}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`badge ${
                        it.noiseLevel === '重'
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : it.noiseLevel === '轻'
                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                          : 'bg-green-100 text-patina-600 border border-green-300'
                      }`}
                    >
                      异响：{it.noiseLevel}
                    </span>
                    <span
                      className={`badge ${
                        it.status === '待修'
                          ? 'bg-amber-500 text-white'
                          : it.status === '停用'
                          ? 'bg-red-700 text-white'
                          : 'bg-patina-500 text-white'
                      }`}
                    >
                      {it.status}
                    </span>
                  </div>
                  {it.note && (
                    <p className="mt-1 text-xs text-industrial-500 leading-relaxed">
                      {it.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCell({
  icon,
  label,
  value,
  valueClass = '',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="p-3 rounded bg-parchment-100 border border-parchment-200">
      <div className="flex items-center gap-1.5 text-industrial-400 mb-1">
        {icon}
        <span className="text-xs font-mono">{label}</span>
      </div>
      <div className={`text-industrial-700 ${valueClass}`}>{value}</div>
    </div>
  );
}
