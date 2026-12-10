const path = require('path');
const express = require('express');
const { orders } = require('./data/orders');
const { orderTotal } = require('./services/money');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const filterByStatus = (status) =>
  status ? orders.filter((order) => order.status === status) : orders;

const findOrder = (id) => orders.find((order) => String(order.id) === id);

app.get('/api/orders', (req, res) => {
  res.json(filterByStatus(req.query.status).map((order) => ({ ...order, total: orderTotal(order) })));
});

app.get('/api/orders/export/xlsx', async (req, res) => {
  const selected = filterByStatus(req.query.status);
  if (selected.length === 0) {
    return res.status(404).json({ error: 'Заказы с таким статусом не найдены' });
  }

  res.setHeader('Content-Type', XLSX_MIME);
  res.setHeader('Content-Disposition', 'attachment; filename="orders-report.xlsx"');
  await streamOrdersExcel(selected, res);
});

app.get('/api/orders/:id', (req, res) => {
  const order = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Заказ не найден' });

  res.json({ ...order, total: orderTotal(order) });
});

app.get('/api/orders/:id/pdf', async (req, res) => {
  const order = findOrder(req.params.id);
  if (!order) return res.status(404).json({ error: 'Заказ не найден' });

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="order-${order.number}.pdf"`);
  await streamOrderPdf(order, `${BASE_URL}/api/orders/${order.id}`, res);
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return res.destroy();

  res.removeHeader('Content-Disposition');
  res.status(500).json({ error: 'Не удалось сформировать документ' });
});

app.listen(PORT, () => console.log(`Сервер запущен: ${BASE_URL}`));
