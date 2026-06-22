import { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Volume2,
  Clock,
  User,
  FileText,
  Tag,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime } from '@/utils';
import type { InspectionWithEquipment } from '@/types';

export function UnitGroupList() {
  const inspections = useAppStore((s) => s.inspections);
  const equipments = useAppStore((s) => s.equipments);
  const setSelectedEquipmentId = useAppStore((s) => s.setSelectedEquipmentId);
  const selectedEquipmentId = useAppStore((s) => s.selectedEquipmentId);

  const groups = useMemo(() => {
    const result: Record<string, InspectionWithEquipment[]> = {};
    const unitSet = new Set<string>();
    for (const eq of equipments) unitSet.add(eq.unitName);

    const sorted = [...inspections].sort((a, b) =>
      b.inspectTime.localeCompare(a.inspectTime)
    );
    for (const insp of sorted) {
      const eq = equipments.find((e) => e.id === insp.equipmentId);
      if (!eq) continue;
      if (!result[eq.unitName]) result[eq.unitName] = [];
      result[eq.unitName].push({ ...insp, equipment: eq });
    }
    for (const name of unitSet) {
      if (!result[name]) result[name] = [];
    }
    return result;
  }, [inspections, equipments]);

  const unitNames = Object.keys(groups).sort();

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (name: string) => {
    setCollapsed((c) => ({ ...c, [name]: !c[name] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-serif font-black text-xl text-industrial-700 flex items-center gap-2">
          <Layers className="w-5 h-5 text-rust-500" />
          机组巡检记录
        </h2>
        <span className="text-xs font-mono text-industrial-400">
          共 {unitNames.length} 个机组 ·{' '}
          {Object.values(groups).reduce((s, g) => s + g.length, 0)} 条记录
        </span>
      </div>

      {unitNames.length === 0 && (
        <div className="card-frame p-8 text-center">
          <FileText className="w-10 h-10 mx-auto text-industrial-300 mb-2" />
          <p className="font-serif text-industrial-400">暂无巡检记录</p>
        </div>
      )}

      {unitNames.map((unitName, groupIdx) => {
        const items = groups[unitName];
        const isCollapsed = collapsed[unitName];
        const hasHeavy = items.some((i) => i.noiseLevel === '重');

        return (
          <div
            key={unitName}
            className="card-frame overflow-hidden animate-fade-in"
            style={{ animationDelay: `${groupIdx * 60}ms` }}
          >
            <button
              onClick={() => toggle(unitName)}
              className="w-full px-5 py-4 bg-metal text-parchment-50
                         flex items-center justify-between gap-3
                         hover:bg-industrial-600 transition-colors
                         border-b-2 border-rust-500"
            >
              <div className="flex items-center gap-3 flex-shrink-0 min-w-0">
                {isCollapsed ? (
                  <ChevronRight className="w-5 h-5 text-rust-300 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-rust-300 flex-shrink-0" />
                )}
                <div className="text-left min-w-0">
                  <div className="font-serif font-black text-lg flex items-center gap-2">
                    {unitName}
                    {hasHeavy && (
                      <span className="badge bg-red-600 text-white border-red-400 animate-pulse">
                        <Volume2 className="w-3 h-3" /> 含重异响
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono opacity-70 tracking-wider">
                    {new Set(items.map((i) => i.equipmentId)).size} 台设备
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="badge bg-rust-500 text-parchment-50 border-rust-400">
                  {items.length} 条
                </span>
              </div>
            </button>

            {!isCollapsed && (
              <div className="overflow-x-auto scrollbar-thin animate-fade-in">
                <table className="w-full text-sm min-w-[720px]">
                  <thead>
                    <tr className="bg-parchment-200 text-industrial-600 font-serif text-xs uppercase tracking-wider">
                      <th className="text-left px-4 py-3 font-bold">
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3" /> 铭牌编号
                        </span>
                      </th>
                      <th className="text-left px-4 py-3 font-bold">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" /> 巡检员
                        </span>
                      </th>
                      <th className="text-left px-4 py-3 font-bold">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> 巡检时刻
                        </span>
                      </th>
                      <th className="text-left px-4 py-3 font-bold">
                        <span className="flex items-center gap-1">
                          <Volume2 className="w-3 h-3" /> 异响等级
                        </span>
                      </th>
                      <th className="text-left px-4 py-3 font-bold">状态</th>
                      <th className="text-left px-4 py-3 font-bold">说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-industrial-400 font-serif"
                        >
                          该机组暂无巡检记录
                        </td>
                      </tr>
                    )}
                    {items.map((item, idx) => (
                      <Row
                        key={item.id}
                        item={item}
                        index={idx}
                        selected={selectedEquipmentId === item.equipmentId}
                        onClick={() => setSelectedEquipmentId(item.equipmentId)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Row({
  item,
  index,
  selected,
  onClick,
}: {
  item: InspectionWithEquipment;
  index: number;
  selected: boolean;
  onClick: () => void;
}) {
  const isHeavy = item.noiseLevel === '重';
  const zebra = index % 2 === 0;

  const baseClass = isHeavy
    ? 'bg-red-50 hover:bg-red-100 border-l-4 border-red-500'
    : zebra
    ? 'bg-parchment-50 hover:bg-parchment-200 border-l-4 border-transparent'
    : 'bg-white hover:bg-parchment-100 border-l-4 border-transparent';

  const selectedClass = selected
    ? 'ring-2 ring-inset ring-rust-400 border-l-4 border-rust-500'
    : '';

  return (
    <tr
      onClick={onClick}
      className={`cursor-pointer transition-colors ${baseClass} ${selectedClass} animate-fade-in`}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <td className="px-4 py-3 font-mono text-xs text-industrial-600 font-semibold">
        {item.equipmentId}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-industrial-500">
        {item.inspectorCode}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-industrial-500 whitespace-nowrap">
        {formatDateTime(item.inspectTime)}
      </td>
      <td className="px-4 py-3">
        <span
          className={`badge ${
            isHeavy
              ? 'bg-red-100 text-red-700 border border-red-300'
              : item.noiseLevel === '轻'
              ? 'bg-amber-100 text-amber-700 border border-amber-300'
              : 'bg-green-100 text-patina-600 border border-green-300'
          }`}
        >
          <Volume2 className="w-3 h-3" />
          {item.noiseLevel}
        </span>
      </td>
      <td className="px-4 py-3">
        <span
          className={`badge ${
            item.status === '待修'
              ? 'bg-amber-500 text-white'
              : item.status === '停用'
              ? 'bg-red-700 text-white'
              : 'bg-patina-500 text-white'
          }`}
        >
          {item.status}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-industrial-500 max-w-xs">
        {item.note ? (
          <p className="line-clamp-2 leading-relaxed font-serif">{item.note}</p>
        ) : (
          <span className="text-industrial-300 font-mono italic">— 无 —</span>
        )}
      </td>
    </tr>
  );
}
