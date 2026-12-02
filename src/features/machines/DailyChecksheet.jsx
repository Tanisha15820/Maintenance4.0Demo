import { useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import loginLogo from '../../assets/images/login-logo.png';
import {
  CHECKSHEET_META,
  DAILY_CHECKSHEET_ITEMS,
  CHECKSHEET_TRACKING_GROUPS,
  OBSERVATION_ROW_NUMBERS,
  REVISION_HISTORY_ROWS,
  CHECKSHEET_DAYS,
} from './checksheetData';

const MARK_SEQUENCE = ['', 'OK', 'NG', 'NA'];

const createInitialRevisions = () => [
  ...REVISION_HISTORY_ROWS.map((r) => ({ ...r })),
  { sNo: '', description: '', revisionNo: '', revisionDate: '' },
];

const createEmptySheet = () => ({
  marks: {},
  performedBy: {},
  verifiedBy: {},
  observations: {},
  revisions: createInitialRevisions(),
});

const renderMarkSymbol = (mark) => {
  if (mark === 'OK') {
    return <span className="font-bold text-[#15803d]">✓</span>;
  }
  if (mark === 'NG') {
    return (
      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-[#b91c1c] text-[9px] font-bold text-[#b91c1c] leading-none">
        ✕
      </span>
    );
  }
  if (mark === 'NA') {
    return <span className="font-bold text-[#475569]">—</span>;
  }
  return null;
};

const DailyChecksheet = () => {
  const [currentSheet, setCurrentSheet] = useState(createEmptySheet);

  const handleToggleCell = (sNo, day) => {
    const cellKey = `${sNo}-${day}`;
    setCurrentSheet((sheet) => {
      const currentVal = sheet.marks[cellKey] || '';
      const nextIndex = (MARK_SEQUENCE.indexOf(currentVal) + 1) % MARK_SEQUENCE.length;
      return {
        ...sheet,
        marks: {
          ...sheet.marks,
          [cellKey]: MARK_SEQUENCE[nextIndex],
        },
      };
    });
  };

  const handleInitialChange = (field, day, value) => {
    setCurrentSheet((sheet) => ({
      ...sheet,
      [field]: {
        ...sheet[field],
        [day]: value.slice(0, 4),
      },
    }));
  };

  const handleObservationChange = (rowNum, colKey, value) => {
    const obsKey = `${rowNum}-${colKey}`;
    setCurrentSheet((sheet) => ({
      ...sheet,
      observations: {
        ...sheet.observations,
        [obsKey]: value,
      },
    }));
  };

  const handleRevisionChange = (rowIndex, field, value) => {
    setCurrentSheet((sheet) => ({
      ...sheet,
      revisions: sheet.revisions.map((rev, idx) =>
        idx === rowIndex ? { ...rev, [field]: value } : rev
      ),
    }));
  };

  const handleResetSheet = () => {
    setCurrentSheet(createEmptySheet());
  };

  return (
    <div className="space-y-4">
      {/* Compact Action Controls */}
      <div className="flex items-center justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={handleResetSheet}
          className="h-9 px-3.5 rounded-xl bg-white border border-[#d6deeb] hover:bg-[#f3f6fb] text-[#334155] hover:text-[#0b57d0] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Sheet</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="h-9 px-3.5 rounded-xl bg-[#0b57d0] hover:bg-[#0947ab] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_4px_12px_rgba(11,87,208,0.22)] transition-all cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Checksheet</span>
        </button>
      </div>

      {/* Exact Printable Check Sheet Document */}
      <section className="bg-white rounded-2xl border border-[#e8eef5] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 sm:p-5 overflow-x-auto">
        <div className="min-w-[1180px] text-[#000000] select-none">
          {/* Top Document Banner Table */}
          <table className="w-full border-collapse border border-[#1e293b] text-xs">
            <tbody>
              <tr>
                <td
                  rowSpan={3}
                  className="w-16 border border-[#1e293b] p-1.5 text-center align-middle bg-white"
                >
                  <img
                    src={loginLogo}
                    alt="Sanko Gosei"
                    className="w-10 h-10 object-contain mx-auto mix-blend-multiply"
                  />
                </td>
                <td
                  rowSpan={3}
                  className="border border-[#1e293b] px-4 py-2 text-center align-middle"
                >
                  <h2 className="text-xl font-extrabold tracking-wide text-[#000000]">
                    {CHECKSHEET_META.title}
                  </h2>
                </td>
                <td className="w-64 border border-[#1e293b] px-2.5 py-0.5 font-medium text-[11px]">
                  Doc. No.- {CHECKSHEET_META.docNo}
                </td>
              </tr>
              <tr>
                <td className="border border-[#1e293b] px-2.5 py-0.5 font-medium text-[11px]">
                  Rev No.- {CHECKSHEET_META.revNo}
                </td>
              </tr>
              <tr>
                <td className="border border-[#1e293b] px-2.5 py-0.5 font-medium text-[11px]">
                  Rev. Date -{CHECKSHEET_META.revDate}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Machine Name & Month Row */}
          <table className="w-full border-collapse border-x border-b border-[#1e293b] text-[11.5px]">
            <tbody>
              <tr>
                <td className="w-1/2 border-r border-[#1e293b] px-2.5 py-1 font-medium">
                  Machine name : {CHECKSHEET_META.machineType}
                </td>
                <td className="w-1/2 px-2.5 py-1 font-medium">
                  Month:-
                </td>
              </tr>
            </tbody>
          </table>

          {/* Table 1: Inspection Standards (S.No. 1 - 27) */}
          <table className="w-full border-collapse border-x border-b border-[#1e293b] text-[11px]">
            <thead>
              <tr className="bg-white font-bold text-center text-[#000000]">
                <th className="w-12 border border-[#1e293b] px-1.5 py-1.5">
                  S.No.
                </th>
                <th className="w-[26%] border border-[#1e293b] px-2 py-1.5">
                  Check points (what)
                </th>
                <th className="w-[27%] border border-[#1e293b] px-2 py-1.5">
                  Where to check/Specification
                </th>
                <th className="w-[21%] border border-[#1e293b] px-2 py-1.5">
                  How to check
                </th>
                <th className="w-[22%] border border-[#1e293b] px-2 py-1.5">
                  Reaction plan
                </th>
              </tr>
            </thead>
            <tbody>
              {DAILY_CHECKSHEET_ITEMS.map((item) => (
                <tr
                  key={item.sNo}
                  className={item.highlightRow ? 'bg-[#ffff00]' : 'bg-white'}
                >
                  <td className="border border-[#1e293b] px-1.5 py-1 text-center font-medium">
                    {item.sNo}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-1 leading-snug">
                    {item.checkpoint}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-1 leading-snug">
                    {item.specification}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-1 leading-snug">
                    {item.howToCheck}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-1 leading-snug">
                    {item.reactionPlan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Table 2: Daily / Weekly / Monthly Check Grid (Days 1 - 31) */}
          <table className="w-full table-fixed border-collapse border-x border-b border-[#1e293b] text-[10.5px]">
            <colgroup>
              <col className="w-9" />
              <col className="w-60" />
              <col className="w-8" />
              {CHECKSHEET_DAYS.map((day) => (
                <col key={day} className="w-7" />
              ))}
            </colgroup>
            <thead>
              <tr className="bg-white text-center font-bold text-[#000000]">
                <th className="border border-[#1e293b] px-1 py-1" />
                <th className="border border-[#1e293b] px-2 py-1">
                  Check points (what)
                </th>
                <th className="border border-[#1e293b] px-1 py-1">F</th>
                {CHECKSHEET_DAYS.map((day) => (
                  <th
                    key={day}
                    className="border border-[#1e293b] px-0.5 py-1 tabular-nums"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CHECKSHEET_TRACKING_GROUPS.map((group) =>
                group.rows.map((item, idx) => {
                  const isLastInGroup = idx === group.rows.length - 1;
                  return (
                    <tr
                      key={item.sNo}
                      className={`bg-white hover:bg-[#f8fafc] ${
                        isLastInGroup ? 'border-b-2 border-b-[#1e293b]' : ''
                      }`}
                    >
                      <td className="border border-[#1e293b] px-1 py-1.5 text-center font-medium">
                        {item.sNo}
                      </td>
                      <td className="border border-[#1e293b] px-2 py-1.5 leading-snug">
                        {item.checkpoint}
                      </td>
                      {idx === 0 && (
                        <td
                          rowSpan={group.rows.length}
                          className="border border-[#1e293b] border-b-2 border-b-[#1e293b] px-0.5 py-1 text-center align-middle font-medium bg-white"
                        >
                          <span
                            className="inline-block [writing-mode:vertical-rl] rotate-180 tracking-wide"
                          >
                            {group.frequency}
                          </span>
                        </td>
                      )}
                      {CHECKSHEET_DAYS.map((day) => {
                        const mark = currentSheet.marks[`${item.sNo}-${day}`] || '';
                        return (
                          <td
                            key={day}
                            onClick={() => handleToggleCell(item.sNo, day)}
                            className={`border border-[#1e293b] text-center align-middle cursor-pointer transition-colors ${
                              mark === 'OK'
                                ? 'bg-[#f0fdf4]'
                                : mark === 'NG'
                                  ? 'bg-[#fef2f2]'
                                  : mark === 'NA'
                                    ? 'bg-[#f8fafc]'
                                    : 'hover:bg-[#eef4ff]'
                            }`}
                          >
                            {renderMarkSymbol(mark)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}

              {/* Performed by (initial)- Row (Grey Shaded) */}
              <tr className="bg-[#bfbfbf]">
                <td className="border border-[#1e293b] px-1 py-2" />
                <td
                  colSpan={2}
                  className="border border-[#1e293b] px-2 py-2 font-medium text-[11px]"
                >
                  Performed by (initial)-
                </td>
                {CHECKSHEET_DAYS.map((day) => (
                  <td
                    key={day}
                    className="border border-[#1e293b] p-0 text-center align-middle"
                  >
                    <input
                      type="text"
                      value={currentSheet.performedBy[day] || ''}
                      onChange={(e) =>
                        handleInitialChange('performedBy', day, e.target.value)
                      }
                      aria-label={`Performed by day ${day}`}
                      className="w-full h-7 bg-transparent text-center text-[10px] font-semibold focus:outline-none focus:bg-white/60"
                    />
                  </td>
                ))}
              </tr>

              {/* Verified by (initial)- Row */}
              <tr className="bg-white">
                <td className="border border-[#1e293b] px-1 py-2" />
                <td
                  colSpan={2}
                  className="border border-[#1e293b] px-2 py-2 font-medium text-[11px]"
                >
                  Verified by (initial)-
                </td>
                {CHECKSHEET_DAYS.map((day) => (
                  <td
                    key={day}
                    className="border border-[#1e293b] p-0 text-center align-middle"
                  >
                    <input
                      type="text"
                      value={currentSheet.verifiedBy[day] || ''}
                      onChange={(e) =>
                        handleInitialChange('verifiedBy', day, e.target.value)
                      }
                      aria-label={`Verified by day ${day}`}
                      className="w-full h-7 bg-transparent text-center text-[10px] font-semibold focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </td>
                ))}
              </tr>

              {/* Symbol Legend Row */}
              <tr className="bg-white text-[11px]">
                <td colSpan={34} className="border border-[#1e293b] px-6 py-1.5">
                  <div className="grid grid-cols-3 items-center max-w-4xl">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-4 h-4 border border-[#1e293b] text-[11px] font-bold">
                        ✓
                      </span>
                      <span>Checked- OK</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-[#1e293b] text-[10px] font-bold">
                        ✕
                      </span>
                      <span>Checked- not OK</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-4 h-2.5 border border-[#1e293b]" />
                      <span>Not checked</span>
                    </div>
                  </div>
                </td>
              </tr>

              {/* Narrow Blank Grid Spacer Row */}
              <tr className="bg-white h-4">
                <td className="border border-[#1e293b]" />
                <td colSpan={2} className="border border-[#1e293b]" />
                {CHECKSHEET_DAYS.map((day) => (
                  <td key={day} className="border border-[#1e293b]" />
                ))}
              </tr>
            </tbody>
          </table>

          {/* Table 3: Observation & Actions Log (1-10 Left, 11-20 Right) */}
          <table className="w-full table-fixed border-collapse border-x border-b border-[#1e293b] text-[11px]">
            <colgroup>
              <col className="w-9" />
              <col className="w-28" />
              <col className="w-8" />
              <col className="w-16" />
              <col />
              <col className="w-8" />
              <col className="w-9" />
              <col className="w-28" />
              <col className="w-16" />
              <col />
            </colgroup>
            <thead>
              <tr className="bg-white text-center font-medium">
                <th className="border border-[#1e293b] py-1">#</th>
                <th className="border border-[#1e293b] py-1">Date</th>
                <th className="border border-[#1e293b] py-1" />
                <th className="border border-[#1e293b] py-1">CP No</th>
                <th className="border border-[#1e293b] py-1">Observation &amp; actions</th>
                <th className="border border-[#1e293b] py-1" />
                <th className="border border-[#1e293b] py-1">#</th>
                <th className="border border-[#1e293b] py-1">Date</th>
                <th className="border border-[#1e293b] py-1">CP No</th>
                <th className="border border-[#1e293b] py-1">Observation &amp; actions</th>
              </tr>
            </thead>
            <tbody>
              {OBSERVATION_ROW_NUMBERS.map((leftNum) => {
                const rightNum = leftNum + 10;
                return (
                  <tr key={leftNum} className="bg-white">
                    <td className="border border-[#1e293b] px-1 py-1 text-center font-medium">
                      {leftNum}
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${leftNum}-date`] || ''}
                        onChange={(e) =>
                          handleObservationChange(leftNum, 'date', e.target.value)
                        }
                        aria-label={`Row ${leftNum} Date`}
                        className="w-full h-6 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0" />
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${leftNum}-cpNo`] || ''}
                        onChange={(e) =>
                          handleObservationChange(leftNum, 'cpNo', e.target.value)
                        }
                        aria-label={`Row ${leftNum} CP No`}
                        className="w-full h-6 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${leftNum}-obs`] || ''}
                        onChange={(e) =>
                          handleObservationChange(leftNum, 'obs', e.target.value)
                        }
                        aria-label={`Row ${leftNum} Observation & actions`}
                        className="w-full h-6 px-2 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>

                    <td className="border border-[#1e293b] p-0" />

                    <td className="border border-[#1e293b] px-1 py-1 text-center font-medium">
                      {rightNum}
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${rightNum}-date`] || ''}
                        onChange={(e) =>
                          handleObservationChange(rightNum, 'date', e.target.value)
                        }
                        aria-label={`Row ${rightNum} Date`}
                        className="w-full h-6 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${rightNum}-cpNo`] || ''}
                        onChange={(e) =>
                          handleObservationChange(rightNum, 'cpNo', e.target.value)
                        }
                        aria-label={`Row ${rightNum} CP No`}
                        className="w-full h-6 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={currentSheet.observations[`${rightNum}-obs`] || ''}
                        onChange={(e) =>
                          handleObservationChange(rightNum, 'obs', e.target.value)
                        }
                        aria-label={`Row ${rightNum} Observation & actions`}
                        className="w-full h-6 px-2 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Bottom Footer Grid: Revision History + PREPARED BY- + APPROVED BY- */}
          <table className="w-full table-fixed border-collapse text-[11px]">
            <colgroup>
              <col className="w-11" />
              <col className="w-60" />
              <col className="w-10" />
              <col className="w-10" />
              <col className="w-8" />
              <col className="w-8" />
              <col className="w-8" />
              {Array.from({ length: 18 }, (_, i) => (
                <col key={i} />
              ))}
            </colgroup>
            <tbody>
              {/* Row 1: Revision History | PREPARED BY- | APPROVED BY- */}
              <tr className="bg-white">
                <td
                  colSpan={7}
                  className="border border-[#1e293b] py-1 text-center text-sm font-medium"
                >
                  Revision History
                </td>
                <td
                  colSpan={9}
                  className="border border-[#1e293b] px-2 py-1 align-middle font-medium text-xs"
                >
                  PREPARED BY-
                </td>
                <td
                  colSpan={9}
                  className="border border-[#1e293b] px-2 py-1 align-middle font-medium text-xs"
                >
                  APPROVED BY-
                </td>
              </tr>

              {/* Row 2: S.No. | Description | Revision No | Revision Date + bordered grid on right */}
              <tr className="bg-white text-center font-medium">
                <td className="border border-[#1e293b] px-1 py-0.5">S.No.</td>
                <td className="border border-[#1e293b] px-2 py-0.5">Description</td>
                <td colSpan={2} className="border border-[#1e293b] px-1 py-0.5">
                  Revision No
                </td>
                <td colSpan={3} className="border border-[#1e293b] px-1 py-0.5">
                  Revision Date
                </td>
                {Array.from({ length: 18 }, (_, i) => (
                  <td
                    key={i}
                    className={`border border-[#e2e8f0] ${
                      i === 0 ? 'border-l-[#1e293b]' : ''
                    } ${i === 17 ? 'border-r-[#1e293b]' : ''}`}
                  />
                ))}
              </tr>

              {/* Rows 3-6: Editable Revision entries */}
              {currentSheet.revisions.slice(0, 4).map((rev, idx) => (
                <tr key={idx} className="h-5 bg-white">
                  <td className="border border-[#1e293b] p-0">
                    <input
                      type="text"
                      value={rev.sNo}
                      onChange={(e) =>
                        handleRevisionChange(idx, 'sNo', e.target.value)
                      }
                      aria-label={`Revision row ${idx + 1} S.No.`}
                      className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </td>
                  <td className="border border-[#1e293b] p-0">
                    <input
                      type="text"
                      value={rev.description}
                      onChange={(e) =>
                        handleRevisionChange(idx, 'description', e.target.value)
                      }
                      aria-label={`Revision row ${idx + 1} Description`}
                      className="w-full h-5 px-2 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </td>
                  <td colSpan={2} className="border border-[#1e293b] p-0">
                    <input
                      type="text"
                      value={rev.revisionNo}
                      onChange={(e) =>
                        handleRevisionChange(idx, 'revisionNo', e.target.value)
                      }
                      aria-label={`Revision row ${idx + 1} Revision No`}
                      className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </td>
                  <td colSpan={3} className="border border-[#1e293b] p-0">
                    <input
                      type="text"
                      value={rev.revisionDate}
                      onChange={(e) =>
                        handleRevisionChange(idx, 'revisionDate', e.target.value)
                      }
                      aria-label={`Revision row ${idx + 1} Revision Date`}
                      className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </td>
                  {Array.from({ length: 18 }, (_, i) => (
                    <td
                      key={i}
                      className={`border border-[#e2e8f0] ${
                        i === 0 ? 'border-l-[#1e293b]' : ''
                      } ${i === 17 ? 'border-r-[#1e293b]' : ''}`}
                    />
                  ))}
                </tr>
              ))}

              {/* Row 7: Bottom divided row matching screenshot */}
              <tr className="h-5 bg-white">
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                <td className="border border-[#1e293b]" />
                {Array.from({ length: 18 }, (_, i) => (
                  <td
                    key={i}
                    className={`border border-[#e2e8f0] ${
                      i === 0 ? 'border-l-[#1e293b]' : ''
                    } ${i === 17 ? 'border-r-[#1e293b]' : ''}`}
                  />
                ))}
              </tr>

              {/* Row 8: Final 4-column editable blank row with bottom/right outer box border */}
              <tr className="h-5 bg-white">
                <td className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={currentSheet.revisions[4]?.sNo || ''}
                    onChange={(e) =>
                      handleRevisionChange(4, 'sNo', e.target.value)
                    }
                    aria-label="Revision row 5 S.No."
                    className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                <td className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={currentSheet.revisions[4]?.description || ''}
                    onChange={(e) =>
                      handleRevisionChange(4, 'description', e.target.value)
                    }
                    aria-label="Revision row 5 Description"
                    className="w-full h-5 px-2 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                <td colSpan={2} className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={currentSheet.revisions[4]?.revisionNo || ''}
                    onChange={(e) =>
                      handleRevisionChange(4, 'revisionNo', e.target.value)
                    }
                    aria-label="Revision row 5 Revision No"
                    className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                <td colSpan={3} className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={currentSheet.revisions[4]?.revisionDate || ''}
                    onChange={(e) =>
                      handleRevisionChange(4, 'revisionDate', e.target.value)
                    }
                    aria-label="Revision row 5 Revision Date"
                    className="w-full h-5 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                {Array.from({ length: 18 }, (_, i) => (
                  <td
                    key={i}
                    className={`border border-[#e2e8f0] border-b-[#1e293b] ${
                      i === 0 ? 'border-l-[#1e293b]' : ''
                    } ${i === 17 ? 'border-r-[#1e293b]' : ''}`}
                  />
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DailyChecksheet;
