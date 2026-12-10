const largeOrderItems = [
  { title: 'Ноутбук Lenovo ThinkPad E16 Gen 2, 16 ГБ ОЗУ, SSD 512 ГБ, без операционной системы', qty: 2, price: 78990 },
  { title: 'Монитор 27" IPS, 2560×1440, 100 Гц, регулировка по высоте и поворот экрана', qty: 4, price: 21490 },
  { title: 'Клавиатура механическая беспроводная', qty: 5, price: 5490 },
  { title: 'Мышь оптическая', qty: 10, price: 890.5 },
  { title: 'Док-станция USB Type-C с двумя выходами HDMI, DisplayPort и поддержкой зарядки 100 Вт', qty: 2, price: 9990 },
  { title: 'Кабель HDMI 2.1, 2 м', qty: 12, price: 649.9 },
  { title: 'Гарнитура с активным шумоподавлением', qty: 3, price: 8750 },
  { title: 'Веб-камера Full HD', qty: 3, price: 3990 },
  { title: 'Источник бесперебойного питания 1500 ВА с чистой синусоидой и ЖК-дисплеем состояния', qty: 1, price: 24300 },
  { title: 'Сетевой фильтр на 6 розеток', qty: 8, price: 790 },
  { title: 'Маршрутизатор Wi-Fi 6', qty: 1, price: 7290 },
  { title: 'Коммутатор управляемый на 24 порта Gigabit Ethernet с креплением в стойку 19 дюймов', qty: 1, price: 15800 },
  { title: 'Патч-корд UTP Cat.6, 3 м', qty: 30, price: 215.5 },
  { title: 'Внешний SSD-накопитель 1 ТБ', qty: 2, price: 8990 },
  { title: 'Флеш-накопитель 128 ГБ', qty: 15, price: 990 },
  { title: 'МФУ лазерное монохромное с двусторонней печатью, сканером и автоподатчиком документов', qty: 1, price: 32990 },
  { title: 'Картридж увеличенной ёмкости', qty: 4, price: 4150 },
  { title: 'Бумага офисная A4, 500 листов', qty: 20, price: 459 },
  { title: 'Кресло офисное эргономичное с поясничной поддержкой и регулируемыми подлокотниками', qty: 5, price: 18900 },
  { title: 'Стол письменный', qty: 5, price: 11200 },
  { title: 'Лампа настольная светодиодная', qty: 5, price: 2390 },
  { title: 'Подставка для ноутбука алюминиевая', qty: 5, price: 1890 },
  { title: 'Проектор портативный с поддержкой беспроводной трансляции экрана и встроенной акустикой', qty: 1, price: 46500 },
  { title: 'Экран для проектора на треноге', qty: 1, price: 6990 },
  { title: 'Маркерная доска 120×90 см', qty: 2, price: 4590 },
  { title: 'Набор маркеров для доски', qty: 6, price: 349 },
  { title: 'Услуга по настройке рабочих мест, установке программного обеспечения и подключению к сети', qty: 5, price: 2500 },
  { title: 'Доставка и подъём на этаж', qty: 1, price: 3500 }
];

const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-01',
    customer: { name: 'Иванов Сергей Петрович', email: 'ivanov@example.com' },
    status: 'paid',
    items: largeOrderItems
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-03',
    customer: { name: 'Петрова Анна Игоревна', email: 'petrova@example.com' },
    status: 'new',
    items: [
      { title: 'Смартфон 8/256 ГБ', qty: 1, price: 34990 },
      { title: 'Чехол силиконовый', qty: 2, price: 690 },
      { title: 'Защитное стекло', qty: 2, price: 450 }
    ]
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-05',
    customer: { name: 'Сидоров Алексей Юрьевич', email: 'sidorov@example.com' },
    status: 'cancelled',
    items: [
      { title: 'Планшет 11"', qty: 1, price: 27990 },
      { title: 'Стилус', qty: 1, price: 4990 }
    ]
  },
  {
    id: 4,
    number: 'INV-2026-004',
    date: '2026-12-08',
    customer: { name: 'Кузнецова Мария Олеговна', email: 'kuznetsova@example.com' },
    status: 'paid',
    items: [
      { title: 'Электронная книга с подсветкой', qty: 1, price: 15490 },
      { title: 'Обложка для электронной книги', qty: 1, price: 1290 }
    ]
  }
];

const STATUS_LABELS = {
  new: 'Новый',
  paid: 'Оплачен',
  cancelled: 'Отменён'
};

module.exports = { orders, STATUS_LABELS };
