import { Fragment, useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import loginLogo from '../../assets/images/login-logo.png';
import {
  PM_CHECKSHEET_META,
  PM_MONTHS_TOP,
  PM_MONTHS_BOTTOM,
  PM_HEATER_SSR_LEFT,
  PM_HEATER_SSR_RIGHT,
  PM_AREA_LABELS,
  PM_CHECKSHEET_ROWS,
  PM_REVISION_ROWS,
} from './pmChecksheetData';

const EMPTY_PM_SHEET = {
  machineNo: '',
  model: '',
  dateOfInsp: '',
  inspectedBy: '',
  startTime: '',
  endTime: '',
  selectedMonth: '',
  otherAbnormalities: '',
  checkedBy: '',
  verifiedBy: '',
  cells: {},
};

const getAreaSpan = (groupKey) => {
  const count = PM_CHECKSHEET_ROWS.filter((r) => r.areaGroup === groupKey).reduce(
    (acc, r) => acc + (r.isHeaterRow ? 2 : 1),
    0
  );
  // hrtc visually spans rows 46-51 plus the Other abnormalities row
  return groupKey === 'hrtc' ? count + 1 : count;
};

const AREA_START_BY_ROW = {
  '1.1': { key: 'img1', span: getAreaSpan('img1') },
  25: { key: 'img2', span: getAreaSpan('img2') },
  34: { key: 'matl', span: getAreaSpan('matl') },
  39: { key: 'mtc', span: getAreaSpan('mtc') },
  43: { key: 'robot', span: getAreaSpan('robot') },
  46: { key: 'hrtc', span: getAreaSpan('hrtc') },
};

const PMChecksheet = () => {
  const [sheet, setSheet] = useState(EMPTY_PM_SHEET);

  const setField = (key, value) => {
    setSheet((prev) => ({ ...prev, [key]: value }));
  };

  const setCellValue = (cellKey, value) => {
    setSheet((prev) => ({
      ...prev,
      cells: {
        ...prev.cells,
        [cellKey]: value,
      },
    }));
  };

  const renderStackedArea = (groupKey, rowSpan) => {
    const lines = PM_AREA_LABELS[groupKey] || [];
    return (
      <td
        rowSpan={rowSpan}
        className="border border-[#1e293b] px-0.5 py-1.5 text-center align-middle font-semibold text-[10px] leading-[1.15] bg-white"
      >
        <div className="flex flex-col items-center justify-center">
          {lines.map((line, idx) =>
            line === '' ? (
              <div key={idx} className="h-1.5" />
            ) : (
              <span key={idx}>{line}</span>
            )
          )}
        </div>
      </td>
    );
  };

  const renderRowNumber = (row) => {
    if (!row.onlinePoint) {
      return row.no;
    }

    return (
      <span className="inline-flex items-center justify-center w-6 h-5 rounded-full border border-[#3b82f6] text-[#000000]">
        {row.no}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Action Controls */}
      <div className="flex items-center justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setSheet(EMPTY_PM_SHEET)}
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

      {/* Exact Printable PM Checksheet Document */}
      <section className="bg-white rounded-2xl border border-[#e8eef5] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 sm:p-5 overflow-x-auto">
        <div className="min-w-[1280px] text-[#000000] select-none">
          {/* Top Document Title & Doc Control Block */}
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
                  className="border border-[#1e293b] px-4 py-1.5 text-center align-middle"
                >
                  <h2 className="text-base font-extrabold tracking-wide text-[#000000]">
                    {PM_CHECKSHEET_META.companyName}
                  </h2>
                </td>
                <td className="w-60 border border-[#1e293b] px-2 py-0.5 text-[10.5px] font-medium">
                  Doc. No.- {PM_CHECKSHEET_META.docNo}
                </td>
              </tr>
              <tr>
                <td className="border border-[#1e293b] px-2 py-0.5 text-[10.5px] font-medium">
                  Rev. No.-{PM_CHECKSHEET_META.revNo}
                </td>
              </tr>
              <tr>
                <td className="border border-[#1e293b] px-2 py-0.5 text-[10.5px] font-medium">
                  Rev. Date -{PM_CHECKSHEET_META.revDate}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={3}
                  className="border border-[#1e293b] px-2 py-1 text-center text-[11px] font-medium"
                >
                  {PM_CHECKSHEET_META.subtitle}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Machine Info, Inspection Timing, Months, Symbol of Judgement & Main Checksheet Table */}
          <table className="w-full table-fixed border-collapse border-x border-b border-[#1e293b] text-[10.5px]">
            <colgroup>
              <col className="w-10" />
              <col className="w-9" />
              <col className="w-44" />
              <col className="w-56" />
              <col className="w-32" />
              <col className="w-44" />
              <col className="w-9" />
              <col className="w-12" />
              <col className="w-12" />
              <col className="w-12" />
              <col className="w-12" />
              <col className="w-12" />
              <col className="w-36" />
              <col className="w-32" />
            </colgroup>
            <thead>
              <tr className="bg-white text-[#000000]">
                <td colSpan={3} className="border border-[#1e293b] p-0">
                  <div className="flex h-7">
                    <div className="w-[116px] shrink-0 border-r border-[#1e293b] px-1.5 flex items-center justify-center font-bold">
                      MACHINE NO
                    </div>
                    <input
                      type="text"
                      value={sheet.machineNo}
                      onChange={(e) => setField('machineNo', e.target.value)}
                      aria-label="Machine No"
                      className="flex-1 min-w-0 h-full px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </div>
                </td>
                <td className="border border-[#1e293b] p-0">
                  <div className="flex items-center h-7 px-1.5 gap-1">
                    <span className="font-bold whitespace-nowrap">DATE OF INSP :</span>
                    <input
                      type="text"
                      value={sheet.dateOfInsp}
                      onChange={(e) => setField('dateOfInsp', e.target.value)}
                      aria-label="Date of Inspection"
                      className="flex-1 min-w-0 h-full bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </div>
                </td>
                <td className="border border-[#1e293b] px-1.5 py-1 font-bold text-left align-middle">
                  START TIME :
                </td>
                <td className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={sheet.startTime}
                    onChange={(e) => setField('startTime', e.target.value)}
                    aria-label="Start Time"
                    className="w-full h-7 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                <td
                  rowSpan={2}
                  className="border border-[#1e293b] px-0.5 py-0.5 text-center align-middle text-[8.5px] font-medium leading-[1.1]"
                >
                  <div>FRE</div>
                  <div>QUE</div>
                  <div>NCY</div>
                  <div>OF</div>
                  <div>INSP</div>
                </td>
                {PM_MONTHS_TOP.map((m) => (
                  <td
                    key={m}
                    onClick={() =>
                      setField('selectedMonth', sheet.selectedMonth === m ? '' : m)
                    }
                    className={`border border-[#1e293b] px-1 py-1 text-center align-middle font-medium cursor-pointer transition-colors ${
                      sheet.selectedMonth === m
                        ? 'bg-[#eef4ff] font-bold text-[#0b57d0]'
                        : 'hover:bg-[#f8fafc]'
                    }`}
                  >
                    {m}
                  </td>
                ))}
                <td className="border border-[#1e293b] px-1 py-1 text-center align-middle font-medium text-[9.5px] whitespace-nowrap">
                  SYMBOL OF JUDGEMENT
                </td>
              </tr>

              <tr className="bg-white text-[#000000]">
                <td colSpan={3} className="border border-[#1e293b] p-0">
                  <div className="flex h-7">
                    <div className="w-[84px] shrink-0 border-r border-[#1e293b] px-1.5 flex items-center justify-center font-bold">
                      MODEL
                    </div>
                    <input
                      type="text"
                      value={sheet.model}
                      onChange={(e) => setField('model', e.target.value)}
                      aria-label="Model"
                      className="flex-1 min-w-0 h-full px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </div>
                </td>
                <td className="border border-[#1e293b] p-0">
                  <div className="flex items-center h-7 px-1.5 gap-1">
                    <span className="font-bold whitespace-nowrap">INSPECTED BY :</span>
                    <input
                      type="text"
                      value={sheet.inspectedBy}
                      onChange={(e) => setField('inspectedBy', e.target.value)}
                      aria-label="Inspected By"
                      className="flex-1 min-w-0 h-full bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                    />
                  </div>
                </td>
                <td className="border border-[#1e293b] px-1.5 py-1 font-bold text-left align-middle">
                  END TIME
                </td>
                <td className="border border-[#1e293b] p-0">
                  <input
                    type="text"
                    value={sheet.endTime}
                    onChange={(e) => setField('endTime', e.target.value)}
                    aria-label="End Time"
                    className="w-full h-7 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
                {PM_MONTHS_BOTTOM.map((m) => (
                  <td
                    key={m}
                    onClick={() =>
                      setField('selectedMonth', sheet.selectedMonth === m ? '' : m)
                    }
                    className={`border border-[#1e293b] px-1 py-1 text-center align-middle font-medium cursor-pointer transition-colors ${
                      sheet.selectedMonth === m
                        ? 'bg-[#eef4ff] font-bold text-[#0b57d0]'
                        : 'hover:bg-[#f8fafc]'
                    }`}
                  >
                    {m}
                  </td>
                ))}
                <td className="border border-[#1e293b] px-1 py-1 text-center align-middle font-medium text-[9.5px] whitespace-nowrap">
                  ✓ - OK&nbsp;&nbsp;&nbsp;X - Not OK
                </td>
              </tr>

              <tr className="bg-white text-center font-medium text-[#000000]">
                <th className="border border-[#1e293b] px-1 py-1.5">NO</th>
                <th className="border border-[#1e293b] px-0.5 py-1.5 text-[9.5px]">
                  AREA
                </th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">CHECK POINT</th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">PROCEDURE</th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">
                  CHECKING METHOD
                </th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">
                  SPECIFICATION
                </th>
                <th className="border border-[#1e293b] px-1 py-1.5">Freq</th>
                <th colSpan={4} className="border border-[#1e293b] px-1.5 py-1.5">
                  OBSERVATION Before PM
                </th>
                <th className="border border-[#1e293b] px-1 py-1.5">JUGE</th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">
                  ACTION TAKEN (IF NG) &amp; After PM Corrective Value
                </th>
                <th className="border border-[#1e293b] px-1.5 py-1.5">DECISION</th>
              </tr>
            </thead>
            <tbody>
              {PM_CHECKSHEET_ROWS.map((row) => {
                const areaStart = AREA_START_BY_ROW[row.no];

                // Special Row 8 with nested Heater (SSR NO) tables
                if (row.isHeaterRow) {
                  return (
                    <Fragment key={row.no}>
                      <tr className="bg-white">
                        <td
                          rowSpan={2}
                          className="border border-[#1e293b] px-1 py-1 text-center align-middle font-medium"
                        >
                          {renderRowNumber(row)}
                        </td>
                        <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle">
                          {row.checkpoint}
                        </td>
                        <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle">
                          <div>{row.procedureTop}</div>
                          <div className="mt-0.5">
                            <span className="font-bold">{row.procedureSpecBold}</span>{' '}
                            {row.procedureSpecText}
                          </div>
                        </td>
                        <td
                          rowSpan={2}
                          className="border border-[#1e293b] px-1.5 py-1 text-center align-middle"
                        >
                          {row.method}
                        </td>
                        <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle">
                          {row.specificationTop}
                        </td>
                        <td className="border border-[#1e293b] px-1 py-1 text-center align-middle font-medium">
                          {row.freq}
                        </td>
                        <td colSpan={4} className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-top-obs'] || ''}
                            onChange={(e) => setCellValue('8-top-obs', e.target.value)}
                            aria-label="Row 8 top observation"
                            className="w-full h-14 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-top-juge'] || ''}
                            onChange={(e) => setCellValue('8-top-juge', e.target.value)}
                            aria-label="Row 8 top judgement"
                            className="w-full h-14 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-top-action'] || ''}
                            onChange={(e) => setCellValue('8-top-action', e.target.value)}
                            aria-label="Row 8 top action"
                            className="w-full h-14 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-top-decision'] || ''}
                            onChange={(e) =>
                              setCellValue('8-top-decision', e.target.value)
                            }
                            aria-label="Row 8 top decision"
                            className="w-full h-14 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                      </tr>

                      {/* Row 8 Bottom: Heater SSR Sub-tables */}
                      <tr className="bg-white">
                        <td className="border border-[#1e293b] p-0 align-top">
                          <table className="w-full table-fixed border-collapse text-[10px]">
                            <colgroup>
                              <col className="w-12" />
                              <col />
                              <col className="w-9" />
                            </colgroup>
                            <thead>
                              <tr>
                                <th
                                  colSpan={3}
                                  className="border-b border-[#1e293b] px-1 py-1 text-center font-bold leading-tight"
                                >
                                  Heater (SSR NO) Specification
                                  <br />
                                  measured&nbsp;&nbsp;&nbsp;&nbsp;Judgement
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {PM_HEATER_SSR_LEFT.map((h, idx) => (
                                <tr
                                  key={h.ssrNo}
                                  className={`h-5 ${
                                    idx < PM_HEATER_SSR_LEFT.length - 1
                                      ? 'border-b border-[#1e293b]'
                                      : ''
                                  }`}
                                >
                                  <td className="px-1 py-0.5 text-left font-normal">
                                    {h.ssrNo}
                                  </td>
                                  <td
                                    className={`px-1 py-0.5 text-center ${
                                      idx < 2 ? 'border-r border-[#1e293b]' : ''
                                    }`}
                                  >
                                    {h.spec}
                                  </td>
                                  <td className="p-0">
                                    <input
                                      type="text"
                                      value={sheet.cells[`ssr-${h.ssrNo}`] || ''}
                                      onChange={(e) =>
                                        setCellValue(`ssr-${h.ssrNo}`, e.target.value)
                                      }
                                      aria-label={`${h.ssrNo} measured`}
                                      className="w-full h-5 px-0.5 bg-transparent text-center text-[10px] focus:outline-none focus:bg-[#f8fafc]"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>

                        <td className="border border-[#1e293b] p-0 align-top">
                          <table className="w-full table-fixed border-collapse text-[10px]">
                            <colgroup>
                              <col className="w-12" />
                              <col className="w-24" />
                              <col />
                            </colgroup>
                            <thead>
                              <tr>
                                <th
                                  colSpan={3}
                                  className="border-b border-[#1e293b] px-1 py-1 text-center font-bold leading-tight"
                                >
                                  Heater (SSR NO) Specification
                                  <br />
                                  measured&nbsp;&nbsp;&nbsp;&nbsp;Judgement
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {PM_HEATER_SSR_RIGHT.map((h) => (
                                <tr key={h.ssrNo} className="h-5 border-b border-[#1e293b]">
                                  <td className="px-1 py-0.5 text-left font-normal">
                                    {h.ssrNo}
                                  </td>
                                  <td className="px-1 py-0.5 text-center">{h.spec}</td>
                                  <td className="p-0">
                                    <input
                                      type="text"
                                      value={sheet.cells[`ssr-${h.ssrNo}`] || ''}
                                      onChange={(e) =>
                                        setCellValue(`ssr-${h.ssrNo}`, e.target.value)
                                      }
                                      aria-label={`${h.ssrNo} measured`}
                                      className="w-full h-5 px-1 bg-transparent text-center text-[10px] focus:outline-none focus:bg-[#f8fafc]"
                                    />
                                  </td>
                                </tr>
                              ))}
                              <tr className="h-5">
                                <td colSpan={3} className="p-0" />
                              </tr>
                            </tbody>
                          </table>
                        </td>

                        <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle">
                          {row.specificationBottom}
                        </td>
                        <td className="border border-[#1e293b] px-1 py-1 text-center align-middle font-medium">
                          {row.freq}
                        </td>
                        <td colSpan={4} className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-bot-obs'] || ''}
                            onChange={(e) => setCellValue('8-bot-obs', e.target.value)}
                            aria-label="Row 8 bottom observation"
                            className="w-full h-24 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-bot-juge'] || ''}
                            onChange={(e) => setCellValue('8-bot-juge', e.target.value)}
                            aria-label="Row 8 bottom judgement"
                            className="w-full h-24 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-bot-action'] || ''}
                            onChange={(e) => setCellValue('8-bot-action', e.target.value)}
                            aria-label="Row 8 bottom action"
                            className="w-full h-24 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                        <td className="border border-[#1e293b] p-0">
                          <input
                            type="text"
                            value={sheet.cells['8-bot-decision'] || ''}
                            onChange={(e) =>
                              setCellValue('8-bot-decision', e.target.value)
                            }
                            aria-label="Row 8 bottom decision"
                            className="w-full h-24 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                      </tr>
                    </Fragment>
                  );
                }

                // Standard Rows (1.1, 1-7, 9-51)
                return (
                  <tr key={row.no} className="bg-white">
                    <td
                      className={`border border-[#1e293b] px-1 py-1.5 text-center font-medium ${
                        row.no === '1.1' ? 'text-right align-bottom' : 'align-middle'
                      }`}
                    >
                      {renderRowNumber(row)}
                    </td>

                    {areaStart && renderStackedArea(areaStart.key, areaStart.span)}

                    <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle">
                      {row.checkpoint}
                    </td>
                    <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle whitespace-pre-line">
                      {row.procedure}
                    </td>
                    <td className="border border-[#1e293b] px-1.5 py-1.5 text-center leading-snug align-middle">
                      {row.method}
                    </td>
                    <td className="border border-[#1e293b] px-2 py-1.5 text-center leading-snug align-middle whitespace-pre-line">
                      {row.specification}
                    </td>
                    <td className="border border-[#1e293b] px-1 py-1.5 text-center align-middle font-medium">
                      {row.freq}
                    </td>

                    {row.observationType === 'voltage3Phase' ? (
                      <>
                        <td className="border border-[#1e293b] border-r-[#e2e8f0] p-1 align-top text-[10px]">
                          <div>RS=</div>
                          <input
                            type="text"
                            value={sheet.cells['3-rs'] || ''}
                            onChange={(e) => setCellValue('3-rs', e.target.value)}
                            aria-label="RS voltage"
                            className="w-full bg-transparent text-[10px] focus:outline-none"
                          />
                        </td>
                        <td className="border border-[#1e293b] border-x-[#e2e8f0] p-1 align-top text-[10px]">
                          <div>ST=</div>
                          <input
                            type="text"
                            value={sheet.cells['3-st'] || ''}
                            onChange={(e) => setCellValue('3-st', e.target.value)}
                            aria-label="ST voltage"
                            className="w-full bg-transparent text-[10px] focus:outline-none"
                          />
                        </td>
                        <td className="border border-[#1e293b] border-x-[#e2e8f0] p-1 align-top text-[10px]">
                          <div>RT=</div>
                          <input
                            type="text"
                            value={sheet.cells['3-rt'] || ''}
                            onChange={(e) => setCellValue('3-rt', e.target.value)}
                            aria-label="RT voltage"
                            className="w-full bg-transparent text-[10px] focus:outline-none"
                          />
                        </td>
                        <td className="border border-[#1e293b] border-l-[#e2e8f0] p-1 align-top text-[10px] leading-tight">
                          <div>RE=</div>
                          <div>SE=</div>
                          <div>TE=</div>
                        </td>
                      </>
                    ) : row.observationType === 'voltageNE' ? (
                      <>
                        <td className="border border-[#1e293b] border-r-[#e2e8f0] px-1 py-1 align-middle text-[10px] whitespace-nowrap">
                          N-E =
                        </td>
                        <td
                          colSpan={3}
                          className="border border-[#1e293b] border-l-[#e2e8f0] p-0 align-middle"
                        >
                          <input
                            type="text"
                            value={sheet.cells['4-ne'] || ''}
                            onChange={(e) => setCellValue('4-ne', e.target.value)}
                            aria-label="Neutral Earth voltage"
                            className="w-full h-7 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                          />
                        </td>
                      </>
                    ) : row.observationType === 'mtcHeater' ? (
                      <>
                        <td
                          colSpan={2}
                          className="border border-[#1e293b] px-1 py-1 align-top text-[9.5px] leading-snug"
                        >
                          <div className="text-center underline font-medium">
                            Core MTC :
                          </div>
                          <div>H1 = _______ A &nbsp; H2 = _______ A</div>
                          <div>H3 = _______ A</div>
                          <div>(H1+H2+H3) / 3 = _______ A</div>
                        </td>
                        <td
                          colSpan={2}
                          className="border border-[#1e293b] px-1 py-1 align-top text-[9.5px] leading-snug"
                        >
                          <div className="text-center underline font-medium">
                            Cavity MTC :
                          </div>
                          <div>H1 = _______ A &nbsp; H2 = _______ A</div>
                          <div>H3 = _______ A</div>
                          <div>(H1+H2+H3) / 3 = _______ A</div>
                        </td>
                      </>
                    ) : (
                      <td colSpan={4} className="border border-[#1e293b] p-0">
                        <input
                          type="text"
                          value={sheet.cells[`${row.no}-obs`] || ''}
                          onChange={(e) =>
                            setCellValue(`${row.no}-obs`, e.target.value)
                          }
                          aria-label={`Row ${row.no} observation`}
                          className="w-full h-8 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                        />
                      </td>
                    )}

                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={sheet.cells[`${row.no}-juge`] || ''}
                        onChange={(e) =>
                          setCellValue(`${row.no}-juge`, e.target.value)
                        }
                        aria-label={`Row ${row.no} judgement`}
                        className="w-full h-8 px-1 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={sheet.cells[`${row.no}-action`] || ''}
                        onChange={(e) =>
                          setCellValue(`${row.no}-action`, e.target.value)
                        }
                        aria-label={`Row ${row.no} action taken`}
                        className="w-full h-8 px-1.5 bg-transparent text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                    <td className="border border-[#1e293b] p-0">
                      <input
                        type="text"
                        value={sheet.cells[`${row.no}-decision`] || ''}
                        onChange={(e) =>
                          setCellValue(`${row.no}-decision`, e.target.value)
                        }
                        aria-label={`Row ${row.no} decision`}
                        className="w-full h-8 px-1.5 bg-transparent text-center text-[10.5px] focus:outline-none focus:bg-[#f8fafc]"
                      />
                    </td>
                  </tr>
                );
              })}

              {/* Other abnormalities (Remarks if any) Row */}
              <tr className="bg-white">
                <td className="border border-[#1e293b] px-1 py-2" />
                <td className="border border-[#1e293b] px-2 py-2 text-center leading-snug font-medium">
                  Other abnormalities
                  <br />
                  (Remarks if any)
                </td>
                <td colSpan={11} className="border border-[#1e293b] p-0">
                  <textarea
                    rows={2}
                    value={sheet.otherAbnormalities}
                    onChange={(e) =>
                      setField('otherAbnormalities', e.target.value)
                    }
                    aria-label="Other abnormalities (Remarks if any)"
                    className="w-full h-full px-2 py-1.5 bg-transparent text-[10.5px] resize-none focus:outline-none focus:bg-[#f8fafc]"
                  />
                </td>
              </tr>
            </tbody>
          </table>

          {/* Bottom Legend, Frequency Key, Revision Table & Sign-off Section */}
          <table className="w-full table-fixed border-collapse border-x border-b border-[#1e293b] text-[10.5px]">
            <colgroup>
              <col className="w-20" />
              <col />
              <col className="w-40" />
              <col className="w-48" />
            </colgroup>
            <tbody>
              {/* Online PM Legend & Frequency Key Row */}
              <tr className="bg-white">
                <td colSpan={2} className="border border-[#1e293b] px-3 py-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-2">
                      <span className="inline-block w-6 h-5 rounded-full border border-[#3b82f6]" />
                      <span>- It shows Online PM points</span>
                    </div>
                    <div className="text-[10.5px] leading-snug">
                      <div>M - Monthly &nbsp; Q - Quarterly ,Monthly</div>
                      <div>H - Half yearly , Quarterly, Monthly</div>
                    </div>
                  </div>
                </td>
                <td className="border border-[#1e293b] px-2 py-1.5 text-center font-medium">
                  SYMBOL OF JUDGEMENT
                </td>
                <td className="border border-[#1e293b] px-2 py-1.5 text-center font-medium">
                  ✓ - OK &nbsp; X - Not OK
                </td>
              </tr>

              {/* Revision Header Row */}
              <tr className="bg-white text-center font-bold text-xs">
                <td className="border border-[#1e293b] px-1.5 py-2">Rev. No.</td>
                <td className="border border-[#1e293b] px-2 py-2">Revision Detail</td>
                <td className="border border-[#1e293b] px-2 py-2">Rev. Date</td>
                <td className="border border-[#1e293b] px-2 py-2" />
              </tr>

              {/* Revision History Rows 1-3 */}
              {PM_REVISION_ROWS.map((rev) => (
                <tr key={rev.revNo} className="bg-white">
                  <td className="border border-[#1e293b] px-1.5 py-2 text-center font-medium">
                    {rev.revNo}
                  </td>
                  <td className="border border-[#1e293b] px-2.5 py-2 leading-snug">
                    {rev.detail}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-2 text-center">
                    {rev.revDate}
                  </td>
                  <td className="border border-[#1e293b] px-2 py-2" />
                </tr>
              ))}

              {/* Checked By / Verified By Footer Row */}
              <tr className="bg-white">
                <td colSpan={2} className="border border-[#1e293b] px-2.5 py-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span className="shrink-0">Checked By :</span>
                    <input
                      type="text"
                      value={sheet.checkedBy}
                      onChange={(e) => setField('checkedBy', e.target.value)}
                      aria-label="Checked By"
                      className="flex-1 bg-transparent text-xs focus:outline-none focus:bg-[#f8fafc] px-1 py-0.5"
                    />
                  </div>
                </td>
                <td colSpan={2} className="border border-[#1e293b] px-2.5 py-2">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span className="shrink-0">Verified By :</span>
                    <input
                      type="text"
                      value={sheet.verifiedBy}
                      onChange={(e) => setField('verifiedBy', e.target.value)}
                      aria-label="Verified By"
                      className="flex-1 bg-transparent text-xs focus:outline-none focus:bg-[#f8fafc] px-1 py-0.5"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default PMChecksheet;
