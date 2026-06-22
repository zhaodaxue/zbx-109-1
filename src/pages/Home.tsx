import { useEffect, useState, useCallback, useMemo } from 'react';
import { Header } from '@/components/Header';
import { ScanInput } from '@/components/ScanInput';
import { EquipmentCard } from '@/components/EquipmentCard';
import { NewInspectionModal } from '@/components/NewInspectionModal';
import { UnitGroupList } from '@/components/UnitGroupList';
import { Toast, type ToastType } from '@/components/Toast';
import { useAppStore } from '@/store/useAppStore';

export default function Home() {
  const lastError = useAppStore((s) => s.lastError);
  const selectedEquipmentId = useAppStore((s) => s.selectedEquipmentId);
  const equipments = useAppStore((s) => s.equipments);
  const inspections = useAppStore((s) => s.inspections);

  const [modalOpen, setModalOpen] = useState(false);
  const [prevInspLen, setPrevInspLen] = useState(inspections.length);
  const [toast, setToast] = useState<{ open: boolean; type: ToastType; msg: string }>({
    open: false,
    type: 'info',
    msg: '',
  });

  const showToast = useCallback((type: ToastType, msg: string) => {
    setToast({ open: true, type, msg });
  }, []);

  useEffect(() => {
    if (lastError) {
      showToast('error', lastError);
    }
  }, [lastError, showToast]);

  useEffect(() => {
    const cur = inspections.length;
    if (cur > prevInspLen) {
      showToast('success', '巡检记录已保存！');
    }
    setPrevInspLen(cur);
  }, [inspections.length, prevInspLen, showToast]);

  const findEquipmentById = useCallback(
    (id: string) => {
      const trimmed = id.trim().toUpperCase();
      return equipments.find(
        (e) => e.id.toUpperCase() === trimmed || e.id === id.trim()
      );
    },
    [equipments]
  );

  const handleAddInspection = () => {
    if (!selectedEquipmentId) {
      showToast('error', '请先选择设备');
      return;
    }
    const eq = findEquipmentById(selectedEquipmentId);
    if (!eq) {
      showToast('error', '未找到设备');
      return;
    }
    if (eq.runnable === 0) {
      showToast('error', '该设备不可运行，禁止新建巡检记录');
      return;
    }
    setModalOpen(true);
  };

  const handleExport = () => {
    const pendingCount = inspections.filter((i) => i.status === '待修').length;
    if (pendingCount === 0) {
      showToast('info', '当前暂无待修巡检记录');
    } else {
      showToast('success', `已导出 ${pendingCount} 条待修记录`);
    }
  };

  const handleFound = () => {
    showToast('success', '设备已找到');
  };

  const pendingListEmpty = useMemo(
    () => !inspections.some((i) => i.status === '待修'),
    [inspections]
  );

  return (
    <div className="min-h-screen">
      <Header onExport={handleExport} />

      <main className="max-w-[1400px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <section className="lg:col-span-2 space-y-6">
            <ScanInput onFound={handleFound} />
            <EquipmentCard onAddInspection={handleAddInspection} />
          </section>

          <section className="lg:col-span-3">
            <UnitGroupList />
          </section>
        </div>

        <footer className="mt-12 pt-6 border-t border-industrial-200 text-center">
          <p className="text-xs font-mono text-industrial-400 tracking-wider">
            © 2026 工业遗产园 · 轧棉机房运维管理系统 · 所有记录仅供演示
          </p>
        </footer>
      </main>

      <NewInspectionModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <Toast
        open={toast.open}
        type={toast.type}
        message={toast.msg}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />

      {pendingListEmpty && null}
    </div>
  );
}
