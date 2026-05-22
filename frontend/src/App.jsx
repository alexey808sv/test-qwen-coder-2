import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:3001/api';

function App() {
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState(['simple']);
  const [currentSentence, setCurrentSentence] = useState(null);
  const [userTranslation, setUserTranslation] = useState('');
  const [checkResult, setCheckResult] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Загрузка категорий при старте
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then(res => res.json())
      .then(data => {
        setCategories(data.categories);
        setSelectedCategories(data.categories.map(c => c.id));
      })
      .catch(err => console.error('Error loading categories:', err));
  }, []);

  // Загрузка нового предложения
  const loadNewSentence = () => {
    if (selectedCategories.length === 0) {
      setError('Выберите хотя бы одну категорию');
      return;
    }
    
    setLoading(true);
    setError(null);
    setCheckResult(null);
    setUserTranslation('');

    const categoriesParam = selectedCategories.map(c => `categories=${c}`).join('&');
    
    fetch(`${API_URL}/sentence?${categoriesParam}`)
      .then(res => {
        if (!res.ok) throw new Error('Ошибка загрузки предложения');
        return res.json();
      })
      .then(data => {
        setCurrentSentence(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  // Загрузка первого предложения при монтировании
  useEffect(() => {
    if (categories.length > 0 && !currentSentence) {
      loadNewSentence();
    }
  }, [categories]);

  // Проверка перевода
  const checkTranslation = () => {
    if (!userTranslation.trim()) {
      setError('Введите перевод');
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`${API_URL}/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sentenceId: currentSentence.id,
        userTranslation: userTranslation.trim(),
      }),
    })
      .then(res => {
        if (!res.ok) throw new Error('Ошибка проверки');
        return res.json();
      })
      .then(data => {
        setCheckResult(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  // Обработка изменения выбранных категорий
  const toggleCategory = (categoryId) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Сохранение настроек и загрузка нового предложения
  const saveSettings = () => {
    setShowSettings(false);
    if (selectedCategories.length > 0) {
      loadNewSentence();
    }
  };

  const categoryName = categories.find(c => c.id === currentSentence?.category)?.name || '';

  return (
    <div className="app">
      <header className="header">
        <h1>📚 Тренажер перевода</h1>
        <button 
          className="settings-btn"
          onClick={() => setShowSettings(!showSettings)}
        >
          ⚙️ Настройки
        </button>
      </header>

      {/* Модальное окно настроек */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Выберите категории предложений</h2>
            <div className="categories-list">
              {categories.map(category => (
                <label key={category.id} className="category-item">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </div>
            {selectedCategories.length === 0 && (
              <p className="warning">Выберите хотя бы одну категорию</p>
            )}
            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowSettings(false)}
              >
                Отмена
              </button>
              <button 
                className="btn btn-primary"
                onClick={saveSettings}
                disabled={selectedCategories.length === 0}
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {error && <div className="error-message">{error}</div>}

        {loading && !currentSentence && (
          <div className="loading">Загрузка...</div>
        )}

        {currentSentence && (
          <div className="exercise-card">
            <div className="category-badge">{categoryName}</div>
            
            <h2 className="sentence-russian">{currentSentence.russian}</h2>
            
            <div className="input-section">
              <label htmlFor="translation">Ваш перевод на английский:</label>
              <textarea
                id="translation"
                value={userTranslation}
                onChange={(e) => setUserTranslation(e.target.value)}
                placeholder="Введите перевод здесь..."
                rows={3}
                disabled={loading || checkResult !== null}
              />
            </div>

            {!checkResult ? (
              <button 
                className="btn btn-primary btn-check"
                onClick={checkTranslation}
                disabled={loading}
              >
                {loading ? 'Проверка...' : 'Проверить перевод'}
              </button>
            ) : (
              <div className={`result ${checkResult.isCorrect ? 'correct' : 'incorrect'}`}>
                <div className="result-header">
                  {checkResult.isCorrect ? (
                    <h3>✅ Правильно!</h3>
                  ) : (
                    <h3>❌ Есть ошибки</h3>
                  )}
                </div>
                
                {!checkResult.isCorrect && (
                  <div className="correct-answer">
                    <strong>Правильный перевод:</strong>
                    <p>{checkResult.correctTranslation}</p>
                  </div>
                )}
                
                <div className="rules-section">
                  <strong>📖 Правила, которые нужно знать:</strong>
                  <p>{checkResult.rules}</p>
                </div>

                <button 
                  className="btn btn-primary btn-next"
                  onClick={loadNewSentence}
                  disabled={loading}
                >
                  Следующее предложение →
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Тренажер для изучения английского языка</p>
      </footer>
    </div>
  )
}

export default App
