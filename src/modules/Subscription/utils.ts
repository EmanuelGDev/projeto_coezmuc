import ExcelJS from "exceljs";

export async function toXlsx<T extends Record<string, unknown>>(
  data: T[],
  sheetName = "Dados"
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);

  if (data.length) {
    sheet.columns = Object.keys(data[0]).map((key) => ({
      header: key,
      key,
      width: Math.max(key.length + 2, 18),
    }));

    sheet.addRows(data);

    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: sheet.columnCount },
    };
  }

  return Buffer.from(await workbook.xlsx.writeBuffer());
}