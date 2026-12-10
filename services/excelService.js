const ExcelJS = require('exceljs');
const { lineTotal, orderTotal } = require('./money');
const { STATUS_LABELS } = require('../data/orders');

const MONEY_FORMAT = '#,##0.00 "₽"';
const DATE_FORMAT = 'dd.mm.yyyy';
const DETAILS_SHEET = 'Детализация позиций';
const THIN = { style: 'thin', color: { argb: 'FFBFBFBF' } };
const BORDER = { top: THIN, left: THIN, bottom: THIN, right: THIN };

function displayText(cell) {
  let value = cell.value;
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return '00.00.0000';
  if (typeof value === 'object' && value.formula) value = value.result ?? '';
  if (typeof value === 'number' && cell.numFmt === MONEY_FORMAT) {
    return `${value.toLocaleString('ru-RU', { minimumFractionDigits: 2 })} ₽`;
  }
  return String(value);
}

function autoFitColumns(sheet, minWidth = 8, maxWidth = 50) {
  sheet.columns.forEach((column) => {
    let width = minWidth;
    column.eachCell({ includeEmpty: false }, (cell, rowNumber) => {
      const reserve = rowNumber === 1 ? 5 : 2;
      width = Math.max(width, displayText(cell).length + reserve);
    });
    column.width = Math.min(width, maxWidth);
  });
}

function styleSheet(sheet, lastDataRow) {
  sheet.eachRow((row) => {
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = BORDER;
      cell.alignment = { vertical: 'top', wrapText: true };
    });
  });

  const header = sheet.getRow(1);
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  });

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: lastDataRow, column: sheet.columnCount }
  };

  autoFitColumns(sheet);
}

const formula = (text, result) => ({ formula: text, result });

function fillSummary(sheet, orders, detailsLastRow) {
  sheet.columns = [
    { header: 'Номер', key: 'number' },
    { header: 'Дата', key: 'date', style: { numFmt: DATE_FORMAT } },
    { header: 'Клиент', key: 'customer' },
    { header: 'Статус', key: 'status' },
    { header: 'Позиций', key: 'count' },
    { header: 'Итоговая сумма', key: 'total', style: { numFmt: MONEY_FORMAT } }
  ];

  orders.forEach((order, i) => {
    const row = i + 2;
    sheet.addRow({
      number: order.number,
      date: new Date(order.date),
      customer: order.customer.name,
      status: STATUS_LABELS[order.status] || order.status,
      count: order.items.length,
      total: formula(
        `SUMIF('${DETAILS_SHEET}'!$A$2:$A$${detailsLastRow},A${row},'${DETAILS_SHEET}'!$E$2:$E$${detailsLastRow})`,
        orderTotal(order)
      )
    });
  });

  const last = orders.length + 1;
  const totalRow = sheet.addRow({
    number: 'Итого',
    customer: 'Количество заказов:',
    status: formula(`COUNTA(A2:A${last})`, orders.length),
    count: formula(`SUM(E2:E${last})`, orders.reduce((s, o) => s + o.items.length, 0)),
    total: formula(`SUM(F2:F${last})`, orders.reduce((s, o) => s + Math.round(orderTotal(o) * 100), 0) / 100)
  });
  totalRow.font = { bold: true };

  styleSheet(sheet, last);
}

function fillDetails(sheet, orders) {
  sheet.columns = [
    { header: '№ заказа', key: 'number' },
    { header: 'Позиция', key: 'title' },
    { header: 'Кол-во', key: 'qty' },
    { header: 'Цена', key: 'price', style: { numFmt: MONEY_FORMAT } },
    { header: 'Сумма', key: 'total', style: { numFmt: MONEY_FORMAT } }
  ];

  let sum = 0;
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const row = sheet.rowCount + 1;
      sum += Math.round(lineTotal(item) * 100);
      sheet.addRow({
        number: order.number,
        title: item.title,
        qty: Number(item.qty),
        price: Number(item.price),
        total: formula(`C${row}*D${row}`, lineTotal(item))
      });
    });
  });

  const last = sheet.rowCount;
  const totalRow = sheet.addRow({
    number: 'Итого',
    total: formula(`SUM(E2:E${last})`, sum / 100)
  });
  totalRow.font = { bold: true };

  styleSheet(sheet, last);
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RPM Docs Service';
  workbook.created = new Date();

  const options = { views: [{ state: 'frozen', ySplit: 1 }] };
  const summary = workbook.addWorksheet('Сводка по заказам', options);
  const details = workbook.addWorksheet(DETAILS_SHEET, options);

  const detailsLastRow = orders.reduce((s, o) => s + o.items.length, 0) + 1;
  fillSummary(summary, orders, detailsLastRow);
  fillDetails(details, orders);

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel, autoFitColumns };
