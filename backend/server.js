const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// База данных предложений с переводами и правилами
const sentences = {
  simple: [
    {
      id: 1,
      russian: "Я люблю программировать",
      english: "I love programming",
      rules: "Present Simple используется для выражения регулярных действий. Глагол 'love' требует после себя герундий (programming) или инфинитив (to program)."
    },
    {
      id: 2,
      russian: "Она работает в офисе",
      english: "She works in an office",
      rules: "В Present Simple к глаголу в 3-м лице единственного числа (she/he/it) добавляется окончание -s/-es. Предлог 'in' используется для указания места работы."
    },
    {
      id: 3,
      russian: "Мы живем в Москве",
      english: "We live in Moscow",
      rules: "Present Simple для постоянного места жительства. С местоимением 'we' глагол используется в базовой форме без окончаний."
    },
    {
      id: 4,
      russian: "Он читает книгу каждый день",
      english: "He reads a book every day",
      rules: "Present Simple с наречиями частоты (every day). К глаголу 'read' в 3-м лице добавляется -s. Неопределенный артикль 'a' перед исчисляемым существительным."
    },
    {
      id: 5,
      russian: "Они играют в футбол",
      english: "They play football",
      rules: "Present Simple с местоимением 'they' - глагол в базовой форме. Названия видов спорта используются без артикля."
    }
  ],
  complex: [
    {
      id: 6,
      russian: "Если бы я знал, я бы пришел раньше",
      english: "If I had known, I would have come earlier",
      rules: "Conditional Type 3 (нереальное условие в прошлом): If + Past Perfect, would have + V3. Используется для ситуаций, которые не произошли в прошлом."
    },
    {
      id: 7,
      russian: "Хотя он устал, он продолжил работать",
      english: "Although he was tired, he continued working",
      rules: "Союз 'although' (хотя) вводит уступительное придаточное предложение. После глагола 'continue' используется герундий."
    },
    {
      id: 8,
      russian: "Книга, которую я купил вчера, очень интересная",
      english: "The book that I bought yesterday is very interesting",
      rules: "Определительное придаточное предложение с союзным словом 'that'. Причастие прошедшего времени 'bought' для завершенного действия."
    },
    {
      id: 9,
      russian: "Я думаю, что он придет завтра",
      english: "I think that he will come tomorrow",
      rules: "Сложноподчиненное предложение с изъяснительным придаточным. Future Simple (will + V) для будущего действия. Союз 'that' может опускаться."
    },
    {
      id: 10,
      russian: "После того как она закончила работу, она пошла домой",
      english: "After she had finished work, she went home",
      rules: "Past Perfect (had + V3) для действия, завершившегося до другого действия в прошлом. Past Simple для последующего действия."
    }
  ],
  interrogative: [
    {
      id: 11,
      russian: "Ты ходил в магазин вчера?",
      english: "Did you go to the shop yesterday?",
      rules: "Общий вопрос в Past Simple: вспомогательный глагол 'did' + подлежащее + глагол в базовой форме. Основной глагол теряет окончание прошедшего времени."
    },
    {
      id: 12,
      russian: "Где ты работаешь?",
      english: "Where do you work?",
      rules: "Специальный вопрос с вопросительным словом 'where'. Present Simple: вспомогательный 'do' + подлежащее + глагол в базовой форме."
    },
    {
      id: 13,
      russian: "Сколько книг ты прочитал?",
      english: "How many books have you read?",
      rules: "Вопрос с 'how many' (сколько) для исчисляемых существительных. Present Perfect (have + V3) подчеркивает результат действия."
    },
    {
      id: 14,
      russian: "Будешь ли ты на встрече завтра?",
      english: "Will you be at the meeting tomorrow?",
      rules: "Общий вопрос в Future Simple: 'will' + подлежащее + глагол. Предлог 'at' для мероприятий/встреч."
    },
    {
      id: 15,
      russian: "Почему она не пришла на работу?",
      english: "Why didn't she come to work?",
      rules: "Отрицательный специальный вопрос: вопросительное слово + didn't + подлежащее + глагол в базовой форме."
    }
  ],
  negative: [
    {
      id: 16,
      russian: "Я не понимаю этот вопрос",
      english: "I don't understand this question",
      rules: "Отрицание в Present Simple: don't/doesn't + глагол в базовой форме. 'Don't' используется с I/you/we/they."
    },
    {
      id: 17,
      russian: "Он никогда не опаздывает",
      english: "He never arrives late",
      rules: "Наречие 'never' уже содержит отрицание, поэтому частица 'not' не нужна. Глагол в 3-м лице с окончанием -s."
    },
    {
      id: 18,
      russian: "Мы не были в Париже",
      english: "We haven't been to Paris",
      rules: "Отрицание в Present Perfect: haven't/hasn't + V3 (been). Предлог 'to' с глаголом движения в значении посещения."
    },
    {
      id: 19,
      russian: "Она не будет участвовать в проекте",
      english: "She won't participate in the project",
      rules: "Отрицание в Future Simple: won't (will not) + глагол. Глагол 'participate' требует предлога 'in'."
    },
    {
      id: 20,
      russian: "Я ничего не знаю об этом",
      english: "I don't know anything about it",
      rules: "Двойное отрицание недопустимо в английском. При наличии 'don't' используется 'anything' вместо 'nothing'. Предлог 'about' для темы."
    }
  ]
};

// Получить доступные категории
app.get('/api/categories', (req, res) => {
  res.json({
    categories: [
      { id: 'simple', name: 'Простые предложения' },
      { id: 'complex', name: 'Сложные предложения' },
      { id: 'interrogative', name: 'Вопросительные предложения' },
      { id: 'negative', name: 'Отрицательные предложения' }
    ]
  });
});

// Получить случайное предложение из выбранных категорий
app.get('/api/sentence', (req, res) => {
  const { categories } = req.query;
  
  if (!categories || categories.length === 0) {
    return res.status(400).json({ error: 'Необходимо выбрать хотя бы одну категорию' });
  }

  const categoryArray = Array.isArray(categories) ? categories : [categories];
  let availableSentences = [];

  categoryArray.forEach(category => {
    if (sentences[category]) {
      availableSentences = [...availableSentences, ...sentences[category]];
    }
  });

  if (availableSentences.length === 0) {
    return res.status(404).json({ error: 'Предложения не найдены' });
  }

  const randomIndex = Math.floor(Math.random() * availableSentences.length);
  const sentence = availableSentences[randomIndex];

  // Возвращаем только русское предложение и ID, без английского перевода и правил
  res.json({
    id: sentence.id,
    russian: sentence.russian,
    category: categoryArray.find(cat => sentences[cat].some(s => s.id === sentence.id))
  });
});

// Проверка перевода
app.post('/api/check', (req, res) => {
  const { sentenceId, userTranslation } = req.body;

  if (!sentenceId || !userTranslation) {
    return res.status(400).json({ error: 'Необходимо указать ID предложения и перевод' });
  }

  // Ищем предложение во всех категориях
  let foundSentence = null;
  for (const category of Object.keys(sentences)) {
    foundSentence = sentences[category].find(s => s.id === parseInt(sentenceId));
    if (foundSentence) break;
  }

  if (!foundSentence) {
    return res.status(404).json({ error: 'Предложение не найдено' });
  }

  // Нормализация текста для сравнения
  const normalize = (text) => text.toLowerCase().trim().replace(/\s+/g, ' ');
  
  const correctTranslation = normalize(foundSentence.english);
  const userAnswer = normalize(userTranslation);

  // Простая проверка на точное совпадение
  const isCorrect = correctTranslation === userAnswer;

  // Более мягкая проверка (допускает небольшие различия в пунктуации)
  const softNormalize = (text) => text.replace(/[.,!?]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  const isSoftCorrect = softNormalize(foundSentence.english) === softNormalize(userTranslation);

  res.json({
    isCorrect: isCorrect || isSoftCorrect,
    correctTranslation: foundSentence.english,
    rules: foundSentence.rules,
    userTranslation: userTranslation
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
