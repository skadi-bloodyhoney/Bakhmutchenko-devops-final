// Початковий набір порад дня (зберігаються в пам'яті процесу)
const initialQuotes = [
  { text: 'Автоматизуй те, що робиш удруге.', author: 'DevOps-порада' },
  { text: 'Маленькі коміти легше переглядати й легше відкочувати.', author: 'DevOps-порада' },
  { text: 'Якщо щось болить у релізі — роби це частіше, доки не перестане.', author: 'DevOps-порада' },
  { text: 'Секрети живуть у сховищі секретів, а не в коді.', author: 'DevOps-порада' },
  { text: 'Інфраструктура, описана кодом, не забувається після відпустки.', author: 'DevOps-порада' },
  { text: 'Зелений пайплайн — найкраща документація того, що все працює.', author: 'DevOps-порада' },
  { text: 'Знищуй тестові ресурси одразу після перевірки — хмара рахує кожну годину.', author: 'DevOps-порада' },
];

function createQuoteStore(seed = initialQuotes) {
  const quotes = seed.map((q, i) => ({ id: i + 1, ...q }));
  let nextId = quotes.length + 1;

  return {
    all() {
      return quotes;
    },
    random() {
      return quotes[Math.floor(Math.random() * quotes.length)];
    },
    add(text, author) {
      const quote = { id: nextId++, text, author: author || 'Анонім' };
      quotes.push(quote);
      return quote;
    },
  };
}

module.exports = { createQuoteStore, initialQuotes };
