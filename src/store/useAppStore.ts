import { create } from 'zustand';
import type {
  Equipment,
  Inspection,
  InspectionWithEquipment,
  AddInspectionPayload,
  AddResult,
  NoiseLevel,
  EquipmentStatus,
} from '@/types';
import {
  mockEquipments,
  mockInspections,
  MAX_PENDING_PER_EQUIPMENT,
} from '@/data/mockData';

interface AppState {
  equipments: Equipment[];
  inspections: Inspection[];
  selectedEquipmentId: string | null;
  MAX_PENDING_PER_EQUIPMENT: number;
  lastError: string | null;

  setSelectedEquipmentId: (id: string | null) => void;
  setLastError: (err: string | null) => void;
  findEquipmentById: (id: string) => Equipment | undefined;
  countPendingByEquipment: (equipmentId: string) => number;
  addInspection: (payload: AddInspectionPayload) => AddResult;
  getPendingInspections: () => InspectionWithEquipment[];
  getInspectionsByEquipment: (equipmentId: string) => Inspection[];
  getGroupedByUnit: () => Record<string, InspectionWithEquipment[]>;
}

function generateInspectionId(): string {
  const num = Math.floor(1100 + Math.random() * 8900);
  return `INSP-${num}`;
}

function nowISO(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    now.getFullYear() +
    '-' +
    pad(now.getMonth() + 1) +
    '-' +
    pad(now.getDate()) +
    'T' +
    pad(now.getHours()) +
    ':' +
    pad(now.getMinutes()) +
    ':' +
    pad(now.getSeconds()) +
    '+08:00'
  );
}

export const useAppStore = create<AppState>((set, get) => ({
  equipments: [...mockEquipments],
  inspections: [...mockInspections],
  selectedEquipmentId: null,
  MAX_PENDING_PER_EQUIPMENT,
  lastError: null,

  setSelectedEquipmentId: (id) => set({ selectedEquipmentId: id, lastError: null }),
  setLastError: (err) => set({ lastError: err }),

  findEquipmentById: (id) => {
    const trimmed = id.trim().toUpperCase();
    return get().equipments.find(
      (e) => e.id.toUpperCase() === trimmed || e.id === id.trim()
    );
  },

  countPendingByEquipment: (equipmentId) => {
    return get().inspections.filter(
      (i) => i.equipmentId === equipmentId && i.status === '待修'
    ).length;
  },

  addInspection: (payload) => {
    const { inspectorCode, noiseLevel, status, note } = payload;
    const equipmentId = payload.equipmentId.trim().toUpperCase();

    if (!inspectorCode.trim()) {
      return { success: false, error: '巡检员代号不能为空' };
    }

    const eq = get().equipments.find((e) => e.id === equipmentId);
    if (!eq) {
      return { success: false, error: '未找到该设备' };
    }
    if (eq.runnable === 0) {
      return { success: false, error: '该设备不可运行，禁止新建巡检记录' };
    }

    if (noiseLevel === '重' && (note.trim().length < 20 || !note.trim())) {
      return { success: false, error: '异响等级为「重」时，说明至少填写 20 字' };
    }

    const pendingCount = get().countPendingByEquipment(equipmentId);
    if (status === '待修' && pendingCount >= MAX_PENDING_PER_EQUIPMENT) {
      return {
        success: false,
        error: `该设备「待修」记录已达上限 (${pendingCount}/${MAX_PENDING_PER_EQUIPMENT})，请先处理现有问题`,
      };
    }

    const newInsp: Inspection = {
      id: generateInspectionId(),
      equipmentId,
      inspectorCode: inspectorCode.trim().toUpperCase(),
      inspectTime: nowISO(),
      noiseLevel: noiseLevel as NoiseLevel,
      status: status as EquipmentStatus,
      note: note.trim(),
    };

    set((s) => ({
      inspections: [newInsp, ...s.inspections],
    }));

    return { success: true };
  },

  getPendingInspections: () => {
    const { inspections, equipments } = get();
    return inspections
      .filter((i) => i.status === '待修')
      .map((i) => ({
        ...i,
        equipment: equipments.find((e) => e.id === i.equipmentId) as Equipment,
      }))
      .filter((i) => i.equipment);
  },

  getInspectionsByEquipment: (equipmentId) => {
    return get()
      .inspections.filter((i) => i.equipmentId === equipmentId)
      .sort((a, b) => b.inspectTime.localeCompare(a.inspectTime));
  },

  getGroupedByUnit: () => {
    const { inspections, equipments } = get();
    const groups: Record<string, InspectionWithEquipment[]> = {};
    const equipmentsByUnit: Record<string, Equipment[]> = {};

    for (const eq of equipments) {
      if (!equipmentsByUnit[eq.unitName]) equipmentsByUnit[eq.unitName] = [];
      equipmentsByUnit[eq.unitName].push(eq);
    }

    for (const insp of [...inspections].sort((a, b) =>
      b.inspectTime.localeCompare(a.inspectTime)
    )) {
      const eq = equipments.find((e) => e.id === insp.equipmentId);
      if (!eq) continue;
      const item: InspectionWithEquipment = { ...insp, equipment: eq };
      if (!groups[eq.unitName]) groups[eq.unitName] = [];
      groups[eq.unitName].push(item);
    }

    for (const unitName of Object.keys(equipmentsByUnit)) {
      if (!groups[unitName]) groups[unitName] = [];
    }

    return groups;
  },
}));
