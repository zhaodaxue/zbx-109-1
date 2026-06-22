import { Factory, Download } from 'lucide-react';
import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { exportPendingCSV } from '@/utils';

interface HeaderProps {
  onExport?: () => void;
}

export function Header({ onExport }: HeaderProps) {
  const inspections = useAppStore((s) => s.inspections);
  const equipments = useAppStore((s) => s.equipments);

  const pending = useMemo(() => {
    return inspections
      .filter((i) => i.status === '待修')
      .map((i) => ({
        ...i,
        equipment: equipments.find((e) => e.id === i.equipmentId)!,
      }))
      .filter((i) => i.equipment);
  }, [inspections, equipments]);

  const handleExport = () => {
    if (pending.length === 0) {
      onExport?.();
      return;
    }
    exportPendingCSV(pending);
    onExport?.();
  };

  return (
    <header className="sticky top-0 z-40 bg-metal text-parchment-50 shadow-industrial border-b-4 border-rust-500">
      <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 bg-brass-plate rounded-md shadow-inset flex items-center justify-center border-2 border-brass-500">
            <Factory className="w-7 h-7 text-industrial-700" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <h1 className="font-serif font-black text-xl md:text-2xl tracking-wide text-shadow-stamp" style={{ color: '#F2E3D1' }}>
              轧棉机房 · 设备铭牌登记
            </h1>
            <p className="text-xs md:text-sm text-industrial-200 font-mono tracking-wider opacity-80">
              INDUSTRIAL HERITAGE · COTTON GIN DEPT
            </p>
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={pending.length === 0}
          className="group btn-rust disabled:bg-industrial-600 disabled:text-industrial-300"
          title={pending.length === 0 ? '暂无待修记录' : `导出 ${pending.length} 条待修记录`}
        >
          <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          <span className="hidden sm:inline">导出待修 CSV</span>
          <span className="sm:hidden">导出</span>
          {pending.length > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-parchment-50 text-rust-600 text-xs font-bold font-mono">
              {pending.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
