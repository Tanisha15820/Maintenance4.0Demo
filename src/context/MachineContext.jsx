import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { machineService } from '../features/machines/machineService';
import {
  checksheetService,
  formatDisplayTimestamp,
} from '../features/machines/checksheetService';
import {
  inspectionScheduleService,
  findDuplicateActiveSchedule,
  generateInspectionTasks,
  formatNowTimestamp,
} from '../features/machines/inspectionScheduleService';

const MachineContext = createContext(null);

export const MachineProvider = ({ children }) => {
  const [machines, setMachines] = useState(() => machineService.getAll());
  const [machineChecksheets, setMachineChecksheets] = useState(() =>
    checksheetService.getAll()
  );
  const [inspectionSchedules, setInspectionSchedules] = useState(() =>
    inspectionScheduleService.getAll()
  );

  useEffect(() => {
    machineService.saveAll(machines);
  }, [machines]);

  useEffect(() => {
    checksheetService.saveAll(machineChecksheets);
  }, [machineChecksheets]);

  useEffect(() => {
    inspectionScheduleService.saveAll(inspectionSchedules);
  }, [inspectionSchedules]);

  // Deterministically derived inspection tasks from active schedules + persisted checksheets
  const inspectionTasks = useMemo(
    () => generateInspectionTasks(inspectionSchedules, machineChecksheets),
    [inspectionSchedules, machineChecksheets]
  );

  const addMachine = (newMachine) => {
    setMachines((prev) => [newMachine, ...prev]);
  };

  const updateMachine = (machineId, updatedFields) => {
    setMachines((prev) =>
      prev.map((m) =>
        m.id === machineId ? { ...m, ...updatedFields, id: m.id } : m
      )
    );
  };

  // Admin / Engineer: create a new machine inspection schedule
  const addInspectionSchedule = (schedulePayload, actor) => {
    const duplicate = findDuplicateActiveSchedule(
      inspectionSchedules,
      schedulePayload
    );
    if (duplicate) {
      return {
        ok: false,
        error: `An active ${duplicate.frequency} schedule (${duplicate.scheduleId}) already exists for ${duplicate.machineId} and ${duplicate.technicianName} during this period.`,
      };
    }

    const nowTs = formatNowTimestamp();
    const newSchedule = {
      ...schedulePayload,
      scheduleId: inspectionScheduleService.generateNextScheduleId(
        inspectionSchedules
      ),
      isActive: schedulePayload.isActive !== false,
      createdBy: actor?.name || 'Admin',
      createdAt: nowTs,
      updatedAt: nowTs,
    };

    setInspectionSchedules((prev) => [newSchedule, ...prev]);
    return { ok: true, schedule: newSchedule };
  };

  // Admin / Engineer: edit an existing machine inspection schedule
  const updateInspectionSchedule = (scheduleId, updates) => {
    const existing = inspectionSchedules.find((s) => s.scheduleId === scheduleId);
    if (!existing) {
      return { ok: false, error: 'Inspection schedule not found.' };
    }

    const merged = {
      ...existing,
      ...updates,
      scheduleId: existing.scheduleId,
      updatedAt: formatNowTimestamp(),
    };

    const duplicate = findDuplicateActiveSchedule(
      inspectionSchedules,
      merged,
      scheduleId
    );
    if (duplicate) {
      return {
        ok: false,
        error: `An active ${duplicate.frequency} schedule (${duplicate.scheduleId}) already exists for ${duplicate.machineId} and ${duplicate.technicianName} during this period.`,
      };
    }

    setInspectionSchedules((prev) =>
      prev.map((s) => (s.scheduleId === scheduleId ? merged : s))
    );
    return { ok: true, schedule: merged };
  };

  // Admin / Engineer: activate or deactivate a schedule
  const toggleInspectionScheduleStatus = (scheduleId) => {
    const existing = inspectionSchedules.find((s) => s.scheduleId === scheduleId);
    if (!existing) return { ok: false, error: 'Inspection schedule not found.' };

    const nextActive = !existing.isActive;
    if (nextActive) {
      const duplicate = findDuplicateActiveSchedule(
        inspectionSchedules,
        { ...existing, isActive: true },
        scheduleId
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Cannot activate: active schedule ${duplicate.scheduleId} already covers the same machine, technician, frequency, and period.`,
        };
      }
    }

    const updated = {
      ...existing,
      isActive: nextActive,
      updatedAt: formatNowTimestamp(),
    };
    setInspectionSchedules((prev) =>
      prev.map((s) => (s.scheduleId === scheduleId ? updated : s))
    );
    return { ok: true, schedule: updated };
  };

  // Technician: save checksheet as Draft (never marks a scheduled task Completed)
  const saveChecksheetDraft = (draftPayload, actor) => {
    let savedRecord = null;
    setMachineChecksheets((prev) => {
      const existingIdx = draftPayload.recordId
        ? prev.findIndex((r) => r.recordId === draftPayload.recordId)
        : draftPayload.taskId
          ? prev.findIndex((r) => r.taskId === draftPayload.taskId)
          : -1;

      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        if (existing.status !== 'Draft') return prev;
        savedRecord = {
          ...existing,
          ...draftPayload,
          recordId: existing.recordId,
          status: 'Draft',
          submittedBy: existing.submittedBy || actor?.name || 'Technician',
          submittedByCode: existing.submittedByCode || actor?.employeeCode || '',
        };
        return prev.map((r, idx) => (idx === existingIdx ? savedRecord : r));
      }

      const recordId = checksheetService.generateNextRecordId(prev);
      savedRecord = {
        ...draftPayload,
        recordId,
        status: 'Draft',
        submittedBy: actor?.name || 'Technician',
        submittedByCode: actor?.employeeCode || '',
      };
      return [savedRecord, ...prev];
    });
    return savedRecord;
  };

  // Technician: submit checksheet (Draft -> Submitted; identical workflow for Pass and Fail)
  const submitMachineChecksheet = (payload, actor) => {
    let submittedRecord = null;
    const nowDisplay = formatDisplayTimestamp();

    setMachineChecksheets((prev) => {
      const existingIdx = payload.recordId
        ? prev.findIndex((r) => r.recordId === payload.recordId)
        : payload.taskId
          ? prev.findIndex((r) => r.taskId === payload.taskId)
          : -1;

      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        if (existing.status !== 'Draft') return prev;
        submittedRecord = {
          ...existing,
          ...payload,
          recordId: existing.recordId,
          status: 'Submitted',
          submittedBy: actor?.name || existing.submittedBy || 'Technician',
          submittedByCode: actor?.employeeCode || existing.submittedByCode || '',
          submittedAt: nowDisplay,
        };
        return prev.map((r, idx) => (idx === existingIdx ? submittedRecord : r));
      }

      const recordId = checksheetService.generateNextRecordId(prev);
      submittedRecord = {
        ...payload,
        recordId,
        status: 'Submitted',
        submittedBy: actor?.name || 'Technician',
        submittedByCode: actor?.employeeCode || '',
        submittedAt: nowDisplay,
      };
      return [submittedRecord, ...prev];
    });

    return submittedRecord;
  };

  // Engineer: review and approve checksheet (Submitted -> Engineer Approved)
  const engineerApproveChecksheet = (recordId, engineerRemarks, actor) => {
    const nowDisplay = formatDisplayTimestamp();
    setMachineChecksheets((prev) =>
      prev.map((rec) => {
        if (rec.recordId !== recordId || rec.status !== 'Submitted') {
          return rec;
        }
        return {
          ...rec,
          status: 'Engineer Approved',
          reviewedBy: actor?.name || 'Engineer',
          reviewedAt: nowDisplay,
          engineerRemarks: (engineerRemarks || '').trim(),
        };
      })
    );
  };

  // Admin: final approve and close checksheet (Engineer Approved -> Closed)
  const adminApproveChecksheet = (recordId, adminRemarks, actor) => {
    const nowDisplay = formatDisplayTimestamp();
    setMachineChecksheets((prev) =>
      prev.map((rec) => {
        if (rec.recordId !== recordId || rec.status !== 'Engineer Approved') {
          return rec;
        }
        return {
          ...rec,
          status: 'Closed',
          approvedBy: actor?.name || 'Admin',
          approvedAt: nowDisplay,
          adminRemarks: (adminRemarks || '').trim(),
        };
      })
    );
  };

  return (
    <MachineContext.Provider
      value={{
        machines,
        addMachine,
        updateMachine,
        machineChecksheets,
        inspectionSchedules,
        inspectionTasks,
        addInspectionSchedule,
        updateInspectionSchedule,
        toggleInspectionScheduleStatus,
        saveChecksheetDraft,
        submitMachineChecksheet,
        engineerApproveChecksheet,
        adminApproveChecksheet,
      }}
    >
      {children}
    </MachineContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useMachines = () => {
  const context = useContext(MachineContext);
  if (!context) {
    throw new Error('useMachines must be used within a MachineProvider');
  }
  return context;
};
