import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ArrowUpRight, Plus, Upload, ClipboardCheck, Edit3 } from 'lucide-react';
import { useMachines } from '../../context/MachineContext';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import SearchInput from '../../components/common/SearchInput';
import TablePagination from '../../components/common/TablePagination';
import { usePagination } from '../../hooks/usePagination';
import { EQUIPMENT_TYPES, MACHINE_STATUSES, CATEGORY_FIELDS, getRegisterColumns } from './machineService';
import { getMachineChecksheetPermissions } from './checksheetService';
import ExcelUploadModal from './ExcelUploadModal';

const ID_PREFIX = {
  'Injection Moulding Machine': 'IMM',
  'Twin Loader': 'TL',
  'Hot Air Dryer': 'HAD',
};

const inputCls =
  'w-full h-10 px-3 bg-[#f8fafc] border border-[#d6deeb] rounded-xl font-semibold text-[#0f172a] focus:outline-none focus:border-[#0b57d0]';

const emptyForm = (machines, equipmentType = EQUIPMENT_TYPES[0]) => {
  const prefix = ID_PREFIX[equipmentType];
  const count = machines.filter((m) => m.id.startsWith(`${prefix}-`)).length + 1;
  return {
    id: `${prefix}-${String(count).padStart(2, '0')}`,
    name: '',
    equipmentType,
    category: '',
    make: '',
    model: '',
    type: 'Electrical',
    serialNo: '',
    yearOfManufacture: '',
    installationDate: '',
    maxLoad: '',
    status: 'Running',
    runningHours: '0',
    lastMaintenance: '2026-11-20',
  };
};

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

const toIsoDateInput = (value) => {
  if (!value || value === '—') return '';
  const trimmed = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const dd = String(parsed.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const toNumericHoursInput = (value) => {
  const digits = String(value ?? '').replace(/[^0-9]/g, '');
  return digits || '0';
};

const formatNowDisplay = () =>
  new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const MachineStatus = () => {
  const navigate = useNavigate();
  const { machines, addMachine, updateMachine, machineChecksheets } = useMachines();
  const { hasPermission } = useAuth();
  const canAddMachine = hasPermission('machines.add');
  const canEditMachine = hasPermission('machines.edit');
  const checksheetPerms = getMachineChecksheetPermissions(hasPermission);

  const submittedCount = machineChecksheets.filter(
    (r) => r.status === 'Submitted'
  ).length;
  const engineerApprovedCount = machineChecksheets.filter(
    (r) => r.status === 'Engineer Approved'
  ).length;
  const technicianActiveCount = machineChecksheets.filter(
    (r) => r.status === 'Draft' || r.status === 'Submitted'
  ).length;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Add / Edit Machine Popup Modal State
  const [isMachineModalOpen, setIsMachineModalOpen] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [formData, setFormData] = useState(() => emptyForm(machines));

  const registerColumns = getRegisterColumns(typeFilter);
  const formHasField = (key) => (CATEGORY_FIELDS[formData.equipmentType] || []).includes(key);

  const typeCounts = machines.reduce((acc, m) => {
    acc[m.equipmentType] = (acc[m.equipmentType] || 0) + 1;
    return acc;
  }, {});

  const filteredMachines = machines.filter((machine) => {
    const matchesStatus = statusFilter === 'All' || machine.status === statusFilter;
    const matchesType = typeFilter === 'All' || machine.equipmentType === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      [machine.id, machine.name, machine.model, machine.make, machine.serialNo, machine.line]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    return matchesStatus && matchesType && matchesSearch;
  });

  const {
    currentPage,
    totalPages,
    totalItems,
    startItem,
    endItem,
    paginatedItems: paginatedMachines,
    setCurrentPage,
  } = usePagination(filteredMachines, 10, `${searchQuery}|${statusFilter}|${typeFilter}`);

  const handleOpenMachineDetails = (machine) => {
    navigate(`/machines/details?id=${encodeURIComponent(machine.id)}`, {
      state: { machine },
    });
  };

  const handleOpenAddModal = () => {
    if (!canAddMachine) return;
    setEditingMachineId(null);
    setFormData(emptyForm(machines, typeFilter === 'All' ? EQUIPMENT_TYPES[0] : typeFilter));
    setIsMachineModalOpen(true);
  };

  const handleOpenEditModal = (machine) => {
    if (!canEditMachine || !machine) return;
    setEditingMachineId(machine.id);
    setFormData({
      id: machine.id || '',
      name: machine.name || '',
      equipmentType: machine.equipmentType || EQUIPMENT_TYPES[0],
      category: machine.category || '',
      make: machine.make || '',
      model: machine.model || '',
      type: machine.type || 'Electrical',
      serialNo: machine.serialNo || '',
      yearOfManufacture: machine.yearOfManufacture || '',
      installationDate: toIsoDateInput(machine.installationDate),
      maxLoad: machine.maxLoad || '',
      status: MACHINE_STATUSES.includes(machine.status) ? machine.status : 'Running',
      runningHours: toNumericHoursInput(machine.runningHours),
      lastMaintenance: toIsoDateInput(machine.lastMaintenance) || '2026-11-20',
    });
    setIsMachineModalOpen(true);
  };

  const handleCloseMachineModal = () => {
    setIsMachineModalOpen(false);
    setEditingMachineId(null);
  };

  const handleTypeChange = (equipmentType) => {
    if (editingMachineId) {
      const nextHasCategory = (CATEGORY_FIELDS[equipmentType] || []).includes('category');
      setFormData((prev) => ({
        ...prev,
        equipmentType,
        category: nextHasCategory ? prev.category : '',
      }));
      return;
    }
    // Switching category in Add mode regenerates the ID and category-specific fields
    const { id, category } = emptyForm(machines, equipmentType);
    setFormData({ ...formData, equipmentType, id, category });
  };

  const handleMachineFormSubmit = (e) => {
    e.preventDefault();

    const rawHrs = String(formData.runningHours).trim();
    const formattedHours = rawHrs.toLowerCase().includes('hr')
      ? rawHrs
      : `${Number(rawHrs || 0).toLocaleString()} hrs`;

    const formattedNow = formatNowDisplay();

    if (editingMachineId) {
      if (!canEditMachine) return;
      const existingMachine = machines.find((m) => m.id === editingMachineId);
      const nextLoad =
        formData.status === 'Running'
          ? existingMachine?.load && existingMachine.load !== '0%'
            ? existingMachine.load
            : '75%'
          : '0%';

      updateMachine(editingMachineId, {
        name: formData.name.trim(),
        equipmentType: formData.equipmentType,
        category: formHasField('category') ? formData.category : '',
        model: formData.model.trim(),
        make: formData.make.trim(),
        type: formData.type,
        serialNo: formData.serialNo.trim(),
        yearOfManufacture: formData.yearOfManufacture.trim(),
        installationDate: formData.installationDate
          ? formatDate(formData.installationDate)
          : existingMachine?.installationDate || '—',
        maxLoad: formData.maxLoad.trim(),
        status: formData.status,
        load: nextLoad,
        runningHours: formattedHours,
        lastMaintenance: formData.lastMaintenance
          ? formatDate(formData.lastMaintenance)
          : existingMachine?.lastMaintenance || '—',
        lastUpdated: formattedNow,
      });
      handleCloseMachineModal();
      return;
    }

    if (!canAddMachine) return;

    addMachine({
      id: formData.id.trim() || `${ID_PREFIX[formData.equipmentType]}-${machines.length + 1}`,
      name: formData.name.trim(),
      equipmentType: formData.equipmentType,
      category: formHasField('category') ? formData.category : '',
      model: formData.model.trim(),
      make: formData.make.trim(),
      type: formData.type,
      serialNo: formData.serialNo.trim(),
      yearOfManufacture: formData.yearOfManufacture.trim(),
      installationDate: formatDate(formData.installationDate),
      maxLoad: formData.maxLoad.trim(),
      status: formData.status,
      load: formData.status === 'Running' ? '75%' : '0%',
      uptime: '—',
      runningHours: formattedHours,
      lastMaintenance: formatDate(formData.lastMaintenance),
      lastUpdated: formattedNow,
    });
    handleCloseMachineModal();
  };

  const pillCls = (active) =>
    `px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${active
      ? 'bg-[#0b57d0] text-white shadow-xs'
      : 'bg-[#f3f6fb] text-[#475569] hover:text-[#0f172a]'
    }`;

  return (
    <div className="space-y-5">
      {/* Role-Based Portal Checksheet Queue Banner */}
      {checksheetPerms.canEngineerReview && submittedCount > 0 && (
        <div className="bg-white rounded-2xl border border-[#fed7aa] px-5 py-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <ClipboardCheck className="w-4 h-4 text-[#ea580c] shrink-0" />
            <span className="font-semibold text-[#334155]">
              <strong className="text-[#c2410c]">{submittedCount}</strong> submitted machine
              checksheet{submittedCount > 1 ? 's are' : ' is'} awaiting Engineer review.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/machines/inspection-history')}
            className="px-3.5 py-1.5 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
          >
            Review Checksheets
          </button>
        </div>
      )}

      {checksheetPerms.canAdminApprove && engineerApprovedCount > 0 && (
        <div className="bg-white rounded-2xl border border-[#bfdbfe] px-5 py-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <ClipboardCheck className="w-4 h-4 text-[#0b57d0] shrink-0" />
            <span className="font-semibold text-[#334155]">
              <strong className="text-[#0b57d0]">{engineerApprovedCount}</strong>{' '}
              Engineer-approved checksheet{engineerApprovedCount > 1 ? 's are' : ' is'} awaiting
              Admin final approval.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/machines/inspection-history')}
            className="px-3.5 py-1.5 rounded-xl bg-[#0b57d0] hover:bg-[#0947ab] text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
          >
            Approve &amp; Close Checksheets
          </button>
        </div>
      )}

      {checksheetPerms.canFillAndSubmit && technicianActiveCount > 0 && (
        <div className="bg-white rounded-2xl border border-[#edf1f7] px-5 py-3.5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <ClipboardCheck className="w-4 h-4 text-[#0b57d0] shrink-0" />
            <span className="font-semibold text-[#334155]">
              Open <strong>Machine Inspection</strong> to fill or submit assigned checksheets, or
              track your submitted checksheet statuses in Inspection History.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/machines/inspection-history')}
            className="px-3.5 py-1.5 rounded-xl bg-[#eef4ff] hover:bg-[#0b57d0] text-[#0b57d0] hover:text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
          >
            My Checksheets ({technicianActiveCount})
          </button>
        </div>
      )}

      {/* Machine Master Register Table Section */}
      <section className="bg-white rounded-2xl border border-[#edf1f7] shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
        <div className="p-6 border-b border-[#f1f5f9] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-[#0f172a]">Machine Master Register &amp; Status</h3>
              <p className="text-xs font-medium text-[#64748b] mt-0.5">
                Click View Details to inspect full machine profile &amp; telemetry
              </p>
            </div>

            {canAddMachine && (
              <div className="ml-auto flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#d6deeb] hover:border-[#0b57d0] hover:text-[#0b57d0] text-[#334155] text-xs font-bold transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b57d0] hover:bg-[#0947ab] text-white text-xs font-bold shadow-[0_6px_16px_rgba(11,87,208,0.22)] transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Machine</span>
                  </button>
              </div>
            )}
          </div>

          {/* Equipment category tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...EQUIPMENT_TYPES].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={pillCls(typeFilter === type).replace('bg-[#0b57d0]', 'bg-[#0f172a]')}
              >
                {type === 'All'
                  ? `All Machines (${machines.length})`
                  : `${type} (${typeCounts[type] || 0})`}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search ID, machine name, model, make, serial..."
              className="w-full sm:w-72"
            />

            {/* Segmented Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...MACHINE_STATUSES].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={pillCls(statusFilter === status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#f1f5f9] text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
                <th className="py-3.5 px-5 whitespace-nowrap">S.No.</th>
                <th className="py-3.5 px-5 whitespace-nowrap">Machine ID</th>
                {registerColumns.map((col) => (
                  <th key={col.key} className="py-3.5 px-5 whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
                <th className="py-3.5 px-5 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9] text-[13px]">
              {paginatedMachines.map((machine, index) => (
                <tr
                  key={machine.id}
                  className="hover:bg-[#f8fafc] transition-colors"
                >
                  <td className="py-3.5 px-5 text-[#64748b] font-semibold whitespace-nowrap">
                    {startItem + index}
                  </td>
                  <td className="py-3.5 px-5 font-bold text-[#0b57d0] whitespace-nowrap">
                    {machine.id}
                  </td>
                  {registerColumns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3.5 px-5 whitespace-nowrap ${
                        col.key === 'name'
                          ? ''
                          : col.key === 'category'
                            ? 'text-[#334155] font-semibold'
                            : col.key === 'model' || col.key === 'maxLoad'
                              ? 'text-[#334155] font-medium'
                              : 'text-[#64748b]'
                      }`}
                    >
                      {col.key === 'name' ? (
                        <div>
                          <p className="font-semibold text-[#0f172a]">{machine.name}</p>
                          <p className="text-[11px] text-[#94a3b8]">{machine.equipmentType}</p>
                        </div>
                      ) : (
                        machine[col.key] || '—'
                      )}
                    </td>
                  ))}
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <StatusBadge status={machine.status} showDot />
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1.5">
                    {canEditMachine && (
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(machine)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3f6fb] hover:bg-[#e2e8f0] text-[#334155] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenMachineDetails(machine)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#eef4ff] hover:bg-[#0b57d0] text-[#0b57d0] hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredMachines.length === 0 && (
                <tr>
                  <td colSpan={registerColumns.length + 4} className="py-10 text-center text-sm text-[#64748b]">
                    No machines match your current search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          startItem={startItem}
          endItem={endItem}
          onPageChange={setCurrentPage}
        />
      </section>

      {/* Excel upload modal (UI only) */}
      <ExcelUploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} />

      {/* Add / Edit Machine Popup Form Modal */}
      <Modal
        isOpen={isMachineModalOpen}
        onClose={handleCloseMachineModal}
        title={editingMachineId ? `Edit Machine — ${editingMachineId}` : 'Add New Machine'}
        subtitle={
          editingMachineId
            ? 'Update existing machine master details and operational status'
            : 'Register a new machine into the master register'
        }
        maxWidth="max-w-xl"
        scrollable
      >
        <form onSubmit={handleMachineFormSubmit} className="p-6 space-y-4 text-xs overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Master List Section</label>
              <select
                value={formData.equipmentType}
                onChange={(e) => handleTypeChange(e.target.value)}
                className={inputCls}
              >
                {EQUIPMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Machine ID</label>
              <input
                type="text"
                value={formData.id}
                disabled={Boolean(editingMachineId)}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                className={`${inputCls} font-bold disabled:opacity-65 disabled:cursor-not-allowed`}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Machine Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Toshiba 220T Servo"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Make</label>
              <input
                type="text"
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                placeholder="e.g. Milacron"
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                placeholder="e.g. OMEGA 350-41 OZ"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Serial No</label>
              <input
                type="text"
                value={formData.serialNo}
                onChange={(e) => setFormData({ ...formData, serialNo: e.target.value })}
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className={inputCls}
              >
                {['Electrical', 'Servo', 'Hydraulic', 'Hybrid', 'All Electrical'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Year of Manufacture</label>
              <input
                type="text"
                value={formData.yearOfManufacture}
                onChange={(e) => setFormData({ ...formData, yearOfManufacture: e.target.value })}
                placeholder="e.g. 2022"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Max Connected Load</label>
              <input
                type="text"
                value={formData.maxLoad}
                onChange={(e) => setFormData({ ...formData, maxLoad: e.target.value })}
                placeholder="e.g. 150 A / 2.5 KW"
                className={inputCls}
              />
            </div>
          </div>

          {formHasField('category') && (
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Category (A / B / C)</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={inputCls}
              >
                {['', 'A', 'B', 'C'].map((c) => (
                  <option key={c} value={c}>
                    {c || '—'}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-[#334155] mb-1.5">Current Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className={inputCls}
            >
              {MACHINE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Installation Date</label>
              <input
                type="date"
                value={formData.installationDate}
                onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Running Hours</label>
              <input
                type="number"
                min="0"
                value={formData.runningHours}
                onChange={(e) => setFormData({ ...formData, runningHours: e.target.value })}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="block font-bold text-[#334155] mb-1.5">Last Maintenance Date</label>
              <input
                type="date"
                value={formData.lastMaintenance}
                onChange={(e) => setFormData({ ...formData, lastMaintenance: e.target.value })}
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCloseMachineModal}
              className="px-4 py-2 rounded-xl border border-[#d6deeb] font-bold text-[#475569] hover:bg-[#f8fafc] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0b57d0] hover:bg-[#0947ab] text-white font-bold shadow-[0_6px_16px_rgba(11,87,208,0.22)] transition-all cursor-pointer"
            >
              {editingMachineId ? 'Update Machine' : 'Save Machine'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MachineStatus;
