## 1. 架构设计

```mermaid
graph TD
    subgraph "前端 (React + Vite)"
        A["App.tsx (主页面)"]
        B["组件层"]
        C["状态管理 (Zustand)"]
        D["工具函数 (utils)"]
        E["Mock 数据"]
    end
    subgraph "浏览器运行时"
        F["用户交互 (输入/点击)"]
        G["LocalStorage (可选持久化)"]
        H["Blob + URL.createObjectURL (CSV导出)"]
    end
    A --> B
    B --> C
    C --> E
    C --> D
    D --> H
    F --> A
```

## 2. 技术描述
- 前端：React@18 + TypeScript + Vite + Tailwind CSS@3 + Zustand
- 初始化工具：Vite（react-ts 模板）
- 后端：无，纯前端 Mock 数据
- 数据库：无，使用本地 JSON + useState/zustand 内存存储
- 图标库：lucide-react

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 单页应用全部功能（无多路由） |

## 4. API 定义
无后端 API，所有操作基于本地 Mock 数据。

## 5. 数据模型

### 5.1 数据模型定义
```mermaid
erDiagram
    EQUIPMENT {
        string id PK "铭牌编号"
        string unitName "机组名称"
        int factoryYear "出厂年"
        int ratedSpeed "额定转速(r/min)"
        int runnable "是否可运行 0/1"
    }
    INSPECTION {
        string id PK "巡检记录ID"
        string equipmentId FK "铭牌编号"
        string inspectorCode "巡检员代号"
        string inspectTime "巡检时刻 ISO8601"
        string noiseLevel "异响等级: 无/轻/重"
        string status "状态: 正常/待修/停用"
        string note "说明"
    }
    EQUIPMENT ||--o{ INSPECTION : has
```

### 5.2 TypeScript 类型定义
```typescript
// 设备类型
interface Equipment {
  id: string;          // 铭牌编号，如 "GM-2024-001"
  unitName: string;    // 机组名称，如 "一号轧棉机组"
  factoryYear: number; // 出厂年，如 1985
  ratedSpeed: number;  // 额定转速转每分
  runnable: 0 | 1;     // 是否可运行
}

// 异响等级
type NoiseLevel = '无' | '轻' | '重';

// 设备状态
type EquipmentStatus = '正常' | '待修' | '停用';

// 巡检记录
interface Inspection {
  id: string;
  equipmentId: string;
  inspectorCode: string;
  inspectTime: string;
  noiseLevel: NoiseLevel;
  status: EquipmentStatus;
  note: string;
}

// 全局 Store
interface AppStore {
  equipments: Equipment[];
  inspections: Inspection[];
  selectedEquipmentId: string | null;
  MAX_PENDING_PER_EQUIPMENT: number; // 每台设备待修上限
  setSelectedEquipmentId: (id: string | null) => void;
  findEquipmentById: (id: string) => Equipment | undefined;
  addInspection: (data: Omit<Inspection, 'id' | 'inspectTime'>) => { success: boolean; error?: string };
  getPendingInspections: () => Inspection[];
  getGroupedByUnit: () => Record<string, (Inspection & { equipment: Equipment })[]>;
}
```

### 5.3 Mock 数据规格
- **设备**：至少 6 台，覆盖 3 个机组（每机组 2 台），其中 1 台不可运行
  - 机组示例：「一号轧棉机组」「二号清花机组」「三号梳棉机组」
  - 出厂年份范围：1978-1995
  - 额定转速示例：360 / 480 / 540 / 720 r/min
- **巡检记录**：至少 10 条，覆盖「正常/待修/停用」三种状态和「无/轻/重」三种异响
  - 某设备「待修」条数接近上限，便于测试超限逻辑
  - MAX_PENDING_PER_EQUIPMENT = 3
