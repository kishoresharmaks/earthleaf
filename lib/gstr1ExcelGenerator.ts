import ExcelJS from 'exceljs';
import { Gstr1Data } from './gstr1Engine';

/**
 * Generates an Excel workbook buffer containing all 16 sheets matching
 * the GSTR-1 offline Excel template format.
 */
export async function generateGstr1ExcelBuffer(data: Gstr1Data): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Earth Leaf Organics ERP';
  workbook.lastModifiedBy = 'Earth Leaf Organics ERP';
  workbook.created = new Date();
  workbook.modified = new Date();

  const applyColumnWidths = (ws: ExcelJS.Worksheet, minWidth = 14) => {
    ws.columns.forEach((col) => {
      let maxLen = minWidth;
      col.eachCell?.({ includeEmpty: false }, (cell) => {
        const str = String(cell.value || '');
        if (str.length > maxLen && str.length < 50) {
          maxLen = str.length;
        }
      });
      col.width = Math.min(Math.max(maxLen + 3, minWidth), 35);
    });
  };

  // Helper for HSN-structured sheets (hsn(b2b), hsn(b2c), itemWiseSale, itemWiseSaleReturn, itemSummary)
  const addHsnSheet = (
    sheetName: string,
    summary: {
      hsnCount: number;
      totalValue: number;
      taxableValue: number;
      totalIgst: number;
      totalCgst: number;
      totalSgst: number;
      totalCess: number;
    },
    headers: string[],
    rows: (string | number)[][],
    includeSpacerRow: boolean,
    minWidth = 14
  ) => {
    const ws = workbook.addWorksheet(sheetName, { views: [{ showGridLines: true }] });
    ws.addRow(['Summary For HSN(12)', '', '', '', '', '', '', '', '', '', '']);
    ws.addRow([
      'No. of HSN',
      '',
      '',
      '',
      'Total Value',
      '',
      'Total Taxable Value',
      'Total Integrated Tax',
      'Total Central Tax',
      'Total State/UT Tax',
      'Total Cess',
    ]);
    ws.addRow([
      summary.hsnCount,
      '',
      '',
      '',
      summary.totalValue,
      '',
      summary.taxableValue,
      summary.totalIgst,
      summary.totalCgst,
      summary.totalSgst,
      summary.totalCess,
    ]);
    ws.addRow(headers);
    if (includeSpacerRow) {
      ws.addRow(['', '', '', '', '', '', '', '', '', '', '']);
    }
    for (const row of rows) {
      ws.addRow(row);
    }
    applyColumnWidths(ws, minWidth);
  };

  // 1. SHEET: GSTR1 Report
  const wsReport = workbook.addWorksheet('GSTR1 Report', { views: [{ showGridLines: true }] });
  wsReport.addRow(['From Year', data.period.fromYear, 'To Year', data.period.toYear, '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['From Month', data.period.fromMonth, 'To Month', data.period.toMonth, '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['1.GSTIN:', data.company.gstin, '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['2.(a)Legal name of the registered person:', data.company.legalName, '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['   (b)Trade name, if any', data.company.tradeName, '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['3.(a)Aggregate Turnover in the preceeding Financial Year:', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['   (b)Aggregate Turnover - April to June, 2017:', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(data.sheets.gstr1Report.headers1);
  wsReport.addRow(data.sheets.gstr1Report.headers2);
  for (const row of data.sheets.gstr1Report.rows) {
    wsReport.addRow(row);
  }
  wsReport.addRow(['', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsReport.addRow(data.sheets.gstr1Report.totals);
  applyColumnWidths(wsReport, 12);

  // 2. SHEET: b2b,sez,de
  const wsB2b = workbook.addWorksheet('b2b,sez,de', { views: [{ showGridLines: true }] });
  wsB2b.addRow(['Summary For B2B, SEZ, DE (4A, 4B, 6B, 6C)', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsB2b.addRow(['No. of Recipients', '', 'No. of Invoices', '', 'Total Invoice Value', '', '', '', '', '', '', 'Total Taxable Value', 'Total Cess']);
  wsB2b.addRow([
    data.sheets.b2b.summary.recipientsCount,
    '',
    data.sheets.b2b.summary.invoicesCount,
    '',
    data.sheets.b2b.summary.totalValue,
    '',
    '',
    '',
    '',
    '',
    '',
    data.sheets.b2b.summary.taxableValue,
    data.sheets.b2b.summary.totalCess,
  ]);
  wsB2b.addRow(data.sheets.b2b.headers);
  for (const row of data.sheets.b2b.rows) {
    wsB2b.addRow(row);
  }
  applyColumnWidths(wsB2b, 15);

  // 3. SHEET: b2cl
  const wsB2cl = workbook.addWorksheet('b2cl', { views: [{ showGridLines: true }] });
  wsB2cl.addRow(['Summary For B2CL(5)', '', '', '', '', '', '', '', '']);
  wsB2cl.addRow(['No. of Invoices', '', 'Total Invoice Value', '', '', '', 'Total Taxable Value', 'Total Cess', '']);
  wsB2cl.addRow([
    data.sheets.b2cl.summary.invoicesCount,
    '',
    data.sheets.b2cl.summary.totalValue,
    '',
    '',
    '',
    data.sheets.b2cl.summary.taxableValue,
    data.sheets.b2cl.summary.totalCess,
    '',
  ]);
  wsB2cl.addRow(data.sheets.b2cl.headers);
  for (const row of data.sheets.b2cl.rows) {
    wsB2cl.addRow(row);
  }
  applyColumnWidths(wsB2cl, 14);

  // 4. SHEET: b2cs
  const wsB2cs = workbook.addWorksheet('b2cs', { views: [{ showGridLines: true }] });
  wsB2cs.addRow(['Summary For B2CS(7)', '', '', '', '', '', '']);
  wsB2cs.addRow(['', '', '', '', 'Total Taxable Value', 'Total Cess', '']);
  wsB2cs.addRow(['', '', '', '', data.sheets.b2cs.summary.taxableValue, data.sheets.b2cs.summary.totalCess, '']);
  wsB2cs.addRow(data.sheets.b2cs.headers);
  for (const row of data.sheets.b2cs.rows) {
    wsB2cs.addRow(row);
  }
  applyColumnWidths(wsB2cs, 14);

  // 5. SHEET: cdnr
  const wsCdnr = workbook.addWorksheet('cdnr', { views: [{ showGridLines: true }] });
  wsCdnr.addRow(['Summary For CDNR(9B)', '', '', '', '', '', '', '', '', '', '', '', '']);
  wsCdnr.addRow(['No. of Recipients', 'No. of Notes', '', '', '', '', '', 'Total Note Value', '', '', 'Total Taxable Value', 'Total Cess', '']);
  wsCdnr.addRow([
    data.sheets.cdnr.summary.recipientsCount,
    data.sheets.cdnr.summary.notesCount,
    '',
    '',
    '',
    '',
    '',
    data.sheets.cdnr.summary.totalValue,
    '',
    '',
    data.sheets.cdnr.summary.taxableValue,
    data.sheets.cdnr.summary.totalCess,
    '',
  ]);
  wsCdnr.addRow(data.sheets.cdnr.headers);
  for (const row of data.sheets.cdnr.rows) {
    wsCdnr.addRow(row);
  }
  applyColumnWidths(wsCdnr, 14);

  // 6. SHEET: cdnur
  const wsCdnur = workbook.addWorksheet('cdnur', { views: [{ showGridLines: true }] });
  wsCdnur.addRow(['Summary For CDNUR(9B)', '', '', '', '', '', '', '', '', '']);
  wsCdnur.addRow(['', 'No. of Notes/Vouchers', '', '', '', 'Total Note Value', '', '', 'Total Taxable Value', 'Total Cess']);
  wsCdnur.addRow([
    '',
    data.sheets.cdnur.summary.notesCount,
    '',
    '',
    '',
    data.sheets.cdnur.summary.totalValue,
    '',
    '',
    data.sheets.cdnur.summary.taxableValue,
    data.sheets.cdnur.summary.totalCess,
  ]);
  wsCdnur.addRow(data.sheets.cdnur.headers);
  for (const row of data.sheets.cdnur.rows) {
    wsCdnur.addRow(row);
  }
  applyColumnWidths(wsCdnur, 14);

  // 7. SHEET: exp
  const wsExp = workbook.addWorksheet('exp', { views: [{ showGridLines: true }] });
  wsExp.addRow(['Summary For EXP(6)', '', '', '', '', '', '', '', '']);
  wsExp.addRow(['', 'No. of Invoices', '', 'Total Invoice Value', '', 'No. of Shipping Bill', '', '', 'Total Taxable Value']);
  wsExp.addRow(['', '', '', '', '', '', '', '', '']);
  wsExp.addRow(data.sheets.exp.headers);
  for (const row of data.sheets.exp.rows) {
    wsExp.addRow(row);
  }
  applyColumnWidths(wsExp, 14);

  // 8. SHEET: at
  const wsAt = workbook.addWorksheet('at', { views: [{ showGridLines: true }] });
  wsAt.addRow(['Summary For Advance Received(11B)', '', '', '', '']);
  wsAt.addRow(['', '', '', 'Total Advance Received', 'Total Cess']);
  wsAt.addRow(['', '', '', '', '']);
  wsAt.addRow(data.sheets.at.headers);
  for (const row of data.sheets.at.rows) {
    wsAt.addRow(row);
  }
  applyColumnWidths(wsAt, 16);

  // 9. SHEET: atadj
  const wsAtadj = workbook.addWorksheet('atadj', { views: [{ showGridLines: true }] });
  wsAtadj.addRow(['Summary For Advance Adjusted(11B)', '', '', '', '']);
  wsAtadj.addRow(['', '', '', 'Total Advance Adjusted', 'Total Cess']);
  wsAtadj.addRow(['', '', '', '', '']);
  wsAtadj.addRow(data.sheets.atadj.headers);
  for (const row of data.sheets.atadj.rows) {
    wsAtadj.addRow(row);
  }
  applyColumnWidths(wsAtadj, 16);

  // 10. SHEET: exemp
  const wsExemp = workbook.addWorksheet('exemp', { views: [{ showGridLines: true }] });
  wsExemp.addRow(['Summary For Nil rated, exempted and non GST outward supplies (8)', '', '', '']);
  wsExemp.addRow(['', 'Total Nil Rated Supplies', 'Total Exempted Supplies', 'Total Non-GST Supplies']);
  wsExemp.addRow(['', '0.00', '0.00', '0']);
  wsExemp.addRow(data.sheets.exemp.headers);
  for (const row of data.sheets.exemp.rows) {
    wsExemp.addRow(row);
  }
  applyColumnWidths(wsExemp, 22);

  // 11-12. HSN sheets
  addHsnSheet('hsn(b2b)', data.sheets.hsnB2b.summary, data.sheets.hsnB2b.headers, data.sheets.hsnB2b.rows, true, 14);
  addHsnSheet('hsn(b2c)', data.sheets.hsnB2c.summary, data.sheets.hsnB2c.headers, data.sheets.hsnB2c.rows, true, 14);

  // 13. SHEET: docs
  const wsDocs = workbook.addWorksheet('docs', { views: [{ showGridLines: true }] });
  wsDocs.addRow(['Summary of documents issued during the tax period (13)', '', '', '', '']);
  wsDocs.addRow(['', '', '', 'Total Number', 'Total Cancelled']);
  wsDocs.addRow(['', '', '', data.sheets.docs.summary.totalNumber, data.sheets.docs.summary.totalCancelled]);
  wsDocs.addRow(data.sheets.docs.headers);
  for (const row of data.sheets.docs.rows) {
    wsDocs.addRow(row);
  }
  applyColumnWidths(wsDocs, 18);

  // 14-16. Item-wise sheets
  addHsnSheet('itemWiseSale', data.sheets.itemWiseSale.summary, data.sheets.itemWiseSale.headers, data.sheets.itemWiseSale.rows, true, 16);
  addHsnSheet('itemWiseSaleReturn', data.sheets.itemWiseSaleReturn.summary, data.sheets.itemWiseSaleReturn.headers, data.sheets.itemWiseSaleReturn.rows, false, 16);
  addHsnSheet('itemSummary', data.sheets.itemSummary.summary, data.sheets.itemSummary.headers, data.sheets.itemSummary.rows, true, 16);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
