import type { InspectionWithEquipment } from '@/types';

export function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      d.getFullYear() +
      '-' +
      pad(d.getMonth() + 1) +
      '-' +
      pad(d.getDate()) +
      ' ' +
      pad(d.getHours()) +
      ':' +
      pad(d.getMinutes())
    );
  } catch {
    return iso;
  }
}

export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  } catch {
    return iso;
  }
}

function escapeCSV(val: string): string {
  if (val == null) return '';
  const s = String(val);
  if (/[",\n\r]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export function exportPendingCSV(items: InspectionWithEquipment[]): void {
  if (items.length === 0) return;

  const headers = [
    '铭牌编号',
    '机组名称',
    '巡检员代号',
    '巡检日期',
    '巡检时刻',
    '异响等级',
    '状态',
    '说明',
  ];

  const rows = items.map((it) => {
    const date = formatDate(it.inspectTime);
    const time = formatDateTime(it.inspectTime).split(' ')[1] ?? '';
    return [
      it.equipmentId,
      it.equipment.unitName,
      it.inspectorCode,
      date,
      time,
      it.noiseLevel,
      it.status,
      it.note,
    ].map(escapeCSV);
  });

  const bom = '\uFEFF';
  const csv =
    bom +
    [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp =
    now.getFullYear() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    '_' +
    pad(now.getHours()) +
    pad(now.getMinutes());
  const filename = `待修巡检记录_${stamp}.csv`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
