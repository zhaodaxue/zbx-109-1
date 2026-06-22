export type NoiseLevel = '无' | '轻' | '重';

export type EquipmentStatus = '正常' | '待修' | '停用';

export interface Equipment {
  id: string;
  unitName: string;
  factoryYear: number;
  ratedSpeed: number;
  runnable: 0 | 1;
}

export interface Inspection {
  id: string;
  equipmentId: string;
  inspectorCode: string;
  inspectTime: string;
  noiseLevel: NoiseLevel;
  status: EquipmentStatus;
  note: string;
}

export interface InspectionWithEquipment extends Inspection {
  equipment: Equipment;
}

export interface AddInspectionPayload {
  equipmentId: string;
  inspectorCode: string;
  noiseLevel: NoiseLevel;
  status: EquipmentStatus;
  note: string;
}

export interface AddResult {
  success: boolean;
  error?: string;
}
