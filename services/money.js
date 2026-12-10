const lineTotal = (item) => Math.round(Number(item.price) * 100) * Number(item.qty) / 100;

const orderTotal = (order) =>
  order.items.reduce((sum, item) => sum + Math.round(lineTotal(item) * 100), 0) / 100;

module.exports = { lineTotal, orderTotal };
