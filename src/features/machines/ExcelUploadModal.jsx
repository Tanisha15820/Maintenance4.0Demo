import { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, X, Info } from 'lucide-react';
import Modal from '../../components/common/Modal';
import { REGISTER_COLUMNS } from './machineService';

const ACCEPTED = '.xlsx,.xls';
const isExcel = (file) => /\.(xlsx|xls)$/i.test(file.name);

const formatSize = (bytes) =>
  bytes > 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

// UI-only upload dialog (Phase 1): selects a file but does NOT parse or upload it.
// Later: call machineService / backend import endpoint from handleUpload.
const ExcelUploadModal = ({ isOpen, onClose }) => {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dragging, setDragging] = useState(false);

  const reset = () => {
    setFile(null);
    setError('');
    setNotice('');
    setDragging(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const pickFile = (picked) => {
    setNotice('');
    if (!picked) return;
    if (!isExcel(picked)) {
      setFile(null);
      setError('Please select an Excel file (.xlsx or .xls).');
      return;
    }
    setError('');
    setFile(picked);
  };

  const handleUpload = () => {
    // Placeholder: no parsing / backend call in Phase 1
    setNotice('Excel import is not connected yet. This is a UI preview; no data was uploaded.');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Upload Equipment Register"
      subtitle="Import machine master data from an Excel workbook"
      maxWidth="max-w-xl"
    >
      <div className="p-6 space-y-4 text-xs">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-2 text-center px-6 py-8 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
            dragging
              ? 'border-[#0b57d0] bg-[#eef4ff]'
              : 'border-[#d6deeb] bg-[#f8fafc] hover:border-[#0b57d0] hover:bg-[#f3f7ff]'
          }`}
        >
          <UploadCloud className="w-8 h-8 text-[#0b57d0]" />
          <p className="font-bold text-[#0f172a] text-sm">Drag &amp; drop your Excel file here</p>
          <p className="text-[#64748b]">
            or <span className="font-bold text-[#0b57d0]">browse</span> to choose a file (.xlsx, .xls)
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {error && (
          <p className="px-3.5 py-2.5 rounded-xl bg-[#feeceb] text-[#b91c1c] font-semibold">{error}</p>
        )}

        {file && (
          <div className="flex items-center gap-3 px-3.5 py-3 rounded-xl border border-[#edf1f7] bg-white">
            <FileSpreadsheet className="w-5 h-5 text-[#16a34a] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-[#0f172a] truncate">{file.name}</p>
              <p className="text-[#64748b]">{formatSize(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setNotice('');
              }}
              className="p-1.5 rounded-lg text-[#64748b] hover:text-[#0f172a] hover:bg-[#f1f5f9] cursor-pointer"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {notice && (
          <p className="px-3.5 py-2.5 rounded-xl bg-[#fff4e5] text-[#c2410c] font-semibold">{notice}</p>
        )}

        <div className="px-3.5 py-3 rounded-xl bg-[#f4f7fb] text-[#475569] space-y-1.5">
          <p className="flex items-center gap-1.5 font-bold text-[#334155]">
            <Info className="w-3.5 h-3.5 text-[#0b57d0]" />
            Supported register fields
          </p>
          <p>
            {REGISTER_COLUMNS.map((c) => c.label).join(' • ')}. Each equipment section (e.g. Injection
            Moulding, Twin Loader, Hot Air Dryer) may use only the fields that apply to it.
          </p>
        </div>

        <div className="pt-1 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-xl border border-[#d6deeb] font-bold text-[#475569] hover:bg-[#f8fafc] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file}
            className="px-5 py-2 rounded-xl bg-[#0b57d0] hover:bg-[#0947ab] text-white font-bold shadow-[0_6px_16px_rgba(11,87,208,0.22)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
          >
            Upload
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ExcelUploadModal;
