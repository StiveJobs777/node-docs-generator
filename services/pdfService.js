const path = require('path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { lineTotal, orderTotal } = require('./money');
const { STATUS_LABELS } = require('../data/orders');

const FONT_REGULAR = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const FONT_BOLD = path.join(__dirname, '..', 'fonts', 'bold.ttf');

const MARGIN = 40;
const CELL_PADDING = 5;
const QR_SIZE = 90;

const COLUMNS = [
  { key: 'index', title: '№', width: 30, align: 'left' },
  { key: 'title', title: 'Наименование', width: 250, align: 'left' },
  { key: 'qty', title: 'Кол-во', width: 50, align: 'right' },
  { key: 'price', title: 'Цена, ₽', width: 85, align: 'right' },
  { key: 'total', title: 'Сумма, ₽', width: 100, align: 'right' }
];
const TABLE_WIDTH = COLUMNS.reduce((sum, column) => sum + column.width, 0);

const formatMoney = (value) =>
  value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso) => iso.split('-').reverse().join('.');

const bottomLimit = (doc) => doc.page.height - doc.page.margins.bottom - 30;

function drawDocumentHeader(doc, order, qrBuffer) {
  const textWidth = TABLE_WIDTH - QR_SIZE - 30;
  const qrX = doc.page.width - MARGIN - QR_SIZE;

  doc.image(qrBuffer, qrX, MARGIN, { width: QR_SIZE });
  doc.font('Regular').fontSize(8).fillColor('#555555')
    .text('Проверить заказ', qrX, MARGIN + QR_SIZE + 2, { width: QR_SIZE, align: 'center' });

  doc.font('Bold').fontSize(18).fillColor('#000000')
    .text(`Счёт-накладная № ${order.number}`, MARGIN, MARGIN, { width: textWidth });

  doc.moveDown(0.5);
  doc.font('Regular').fontSize(10);
  [
    `Дата: ${formatDate(order.date)}`,
    `Клиент: ${order.customer.name}`,
    `Email: ${order.customer.email}`,
    `Статус: ${STATUS_LABELS[order.status] || order.status}`
  ].forEach((line) => doc.text(line, { width: textWidth }));

  return Math.max(doc.y, MARGIN + QR_SIZE + 16) + 16;
}

function drawCells(doc, values, y) {
  let x = MARGIN;
  COLUMNS.forEach((column) => {
    doc.text(String(values[column.key]), x + CELL_PADDING, y + CELL_PADDING, {
      width: column.width - CELL_PADDING * 2,
      align: column.align
    });
    x += column.width;
  });
}

function drawTableHeader(doc, y) {
  const height = 22;
  const titles = Object.fromEntries(COLUMNS.map((column) => [column.key, column.title]));

  doc.rect(MARGIN, y, TABLE_WIDTH, height).fill('#1f1f1f');
  doc.font('Bold').fontSize(10).fillColor('#ffffff');
  drawCells(doc, titles, y);

  return y + height;
}

function drawTable(doc, items, startY) {
  let y = drawTableHeader(doc, startY);
  const titleWidth = COLUMNS[1].width - CELL_PADDING * 2;

  items.forEach((item, i) => {
    doc.font('Regular').fontSize(10);
    const textHeight = doc.heightOfString(item.title, { width: titleWidth });
    const rowHeight = Math.max(textHeight + CELL_PADDING * 2, 22);

    if (y + rowHeight > bottomLimit(doc)) {
      doc.addPage();
      y = drawTableHeader(doc, doc.page.margins.top);
    }

    if (i % 2 === 1) {
      doc.rect(MARGIN, y, TABLE_WIDTH, rowHeight).fill('#f2f2f2');
    }
    doc.moveTo(MARGIN, y + rowHeight)
      .lineTo(MARGIN + TABLE_WIDTH, y + rowHeight)
      .lineWidth(0.5)
      .stroke('#cccccc');

    doc.font('Regular').fontSize(10).fillColor('#000000');
    drawCells(doc, {
      index: i + 1,
      title: item.title,
      qty: item.qty,
      price: formatMoney(Number(item.price)),
      total: formatMoney(lineTotal(item))
    }, y);

    y += rowHeight;
  });

  return y;
}

function drawTotal(doc, order, y) {
  const blockHeight = 50;
  if (y + blockHeight > bottomLimit(doc)) {
    doc.addPage();
    y = doc.page.margins.top;
  }

  doc.font('Bold').fontSize(14).fillColor('#000000')
    .text(`Итого: ${formatMoney(orderTotal(order))} ₽`, MARGIN, y + 12, {
      width: TABLE_WIDTH,
      align: 'right'
    });
  doc.font('Regular').fontSize(9).fillColor('#555555')
    .text(`Всего позиций: ${order.items.length}`, MARGIN, doc.y + 2, {
      width: TABLE_WIDTH,
      align: 'right'
    });
}

function drawPageNumbers(doc) {
  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    const { bottom } = doc.page.margins;
    doc.page.margins.bottom = 0;
    doc.font('Regular').fontSize(9).fillColor('#666666').text(
      `Страница ${i + 1} из ${count}`,
      MARGIN,
      doc.page.height - 30,
      { align: 'center', width: doc.page.width - MARGIN * 2, lineBreak: false }
    );
    doc.page.margins.bottom = bottom;
  }
}

async function streamOrderPdf(order, verifyUrl, res) {
  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 280, margin: 1 });

  const doc = new PDFDocument({
    size: 'A4',
    margin: MARGIN,
    bufferPages: true,
    info: { Title: `Счёт ${order.number}` }
  });
  doc.registerFont('Regular', FONT_REGULAR);
  doc.registerFont('Bold', FONT_BOLD);
  doc.pipe(res);

  const tableY = drawDocumentHeader(doc, order, qrBuffer);
  const totalY = drawTable(doc, order.items, tableY);
  drawTotal(doc, order, totalY);
  drawPageNumbers(doc);

  doc.end();
}

module.exports = { streamOrderPdf };
