import { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import ConverterWorkspace from './components/ConverterWorkspace';
import CurrencyConverter from './components/CurrencyConverter';
import Favorites from './components/Favorites';
import RecentHistory from './components/RecentHistory';
import Notification from './components/Notification';
import { UNIT_CATEGORIES, POPULAR_CONVERSIONS } from './utils/unitConversions';
import { fetchExchangeRates } from './utils/currencyService';
import {
  loadFavorites,
  saveFavorites,
  loadHistory,
  saveHistory,
  clearHistoryStorage,
} from './utils/storage';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('unit');

  // Unit converter state
  const [activeCategory, setActiveCategory] = useState('length');
  const [unitAmount, setUnitAmount] = useState('100');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // Currency converter state
  const [currencyAmount, setCurrencyAmount] = useState('1000');
  const [fromCurrency, setFromCurrency] = useState('INR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState(null);
  const [providerDate, setProviderDate] = useState('');
  const [lastFetched, setLastFetched] = useState(null);
  const [isLoadingRates, setIsLoadingRates] = useState(false);
  const [currencyError, setCurrencyError] = useState('');

  // Persisted collections
  const [favorites, setFavorites] = useState(() => loadFavorites());
  const [recentHistory, setRecentHistory] = useState(() => loadHistory());

  // Toast notifications
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type });
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(timer);
  }, [notification]);

  // Persist favorites & history
  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveHistory(recentHistory);
  }, [recentHistory]);

  // Fetch currency rates whenever base currency changes or tab opens
  const loadRates = useCallback(async (base, forceRefresh = false) => {
    setIsLoadingRates(true);
    setCurrencyError('');
    try {
      const data = await fetchExchangeRates(base, { forceRefresh });
      setExchangeRates(data.rates);
      setProviderDate(data.providerDate || '');
      setLastFetched(data.fetchedAt);
      if (forceRefresh) {
        showNotification('Exchange rates refreshed.', 'success');
      }
    } catch (err) {
      setExchangeRates(null);
      setCurrencyError(
        err instanceof Error
          ? `Unable to fetch rates: ${err.message}`
          : 'Unable to fetch exchange rates. Check your internet connection.'
      );
    } finally {
      setIsLoadingRates(false);
    }
  }, [showNotification]);

  useEffect(() => {
    if (activeTab === 'currency') {
      loadRates(fromCurrency, false);
    }
  }, [activeTab, fromCurrency, loadRates]);

  const handleCategoryChange = (newCategory) => {
    const cfg = UNIT_CATEGORIES[newCategory];
    setActiveCategory(newCategory);
    setFromUnit(cfg.defaultFrom);
    setToUnit(cfg.defaultTo);
  };

  // Current pair favorite ID
  const currentFavoriteId = useMemo(() => {
    if (activeTab === 'unit') {
      return `unit:${activeCategory}:${fromUnit}:${toUnit}`;
    }
    return `currency:${fromCurrency}:${toCurrency}`;
  }, [activeTab, activeCategory, fromUnit, toUnit, fromCurrency, toCurrency]);

  const isCurrentFavorite = useMemo(
    () => favorites.some((f) => f.id === currentFavoriteId),
    [favorites, currentFavoriteId]
  );

  const handleToggleFavorite = () => {
    if (isCurrentFavorite) {
      setFavorites((prev) => prev.filter((f) => f.id !== currentFavoriteId));
      showNotification('Removed from favorites.', 'success');
      return;
    }

    if (activeTab === 'unit') {
      const cfg = UNIT_CATEGORIES[activeCategory];
      const newFav = {
        id: currentFavoriteId,
        type: 'unit',
        category: activeCategory,
        categoryLabel: cfg.label,
        from: fromUnit,
        to: toUnit,
        fromLabel: cfg.units[fromUnit].label,
        toLabel: cfg.units[toUnit].label,
      };
      setFavorites((prev) => [newFav, ...prev]);
    } else {
      const newFav = {
        id: currentFavoriteId,
        type: 'currency',
        category: 'currency',
        categoryLabel: 'Currency',
        from: fromCurrency,
        to: toCurrency,
        fromLabel: fromCurrency,
        toLabel: toCurrency,
      };
      setFavorites((prev) => [newFav, ...prev]);
    }
    showNotification('Added to favorites.', 'success');
  };

  const handleSelectFavorite = (fav) => {
    if (fav.type === 'unit') {
      setActiveTab('unit');
      setActiveCategory(fav.category);
      setFromUnit(fav.from);
      setToUnit(fav.to);
    } else {
      setActiveTab('currency');
      setFromCurrency(fav.from);
      setToCurrency(fav.to);
    }
  };

  const handleRemoveFavorite = (id) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    showNotification('Removed from favorites.', 'success');
  };

  const handleRecordHistory = useCallback((entry) => {
    setRecentHistory((prev) => {
      const duplicateTop =
        prev[0] &&
        prev[0].type === entry.type &&
        prev[0].category === entry.category &&
        prev[0].amount === entry.amount &&
        prev[0].fromUnit === entry.fromUnit &&
        prev[0].toUnit === entry.toUnit;

      if (duplicateTop) return prev;

      const record = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      };
      return [record, ...prev].slice(0, 50);
    });
  }, []);

  const handleSelectHistory = (entry) => {
    if (entry.type === 'unit') {
      setActiveTab('unit');
      setActiveCategory(entry.category);
      setFromUnit(entry.fromUnit);
      setToUnit(entry.toUnit);
      setUnitAmount(entry.amount);
    } else {
      setActiveTab('currency');
      setFromCurrency(entry.fromUnit);
      setToCurrency(entry.toUnit);
      setCurrencyAmount(entry.amount);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all recent conversion history?')) {
      setRecentHistory([]);
      clearHistoryStorage();
      showNotification('Conversion history cleared.', 'success');
    }
  };

  const handlePopularClick = (item) => {
    if (item.type === 'unit') {
      setActiveTab('unit');
      setActiveCategory(item.category);
      setFromUnit(item.from);
      setToUnit(item.to);
    } else {
      setActiveTab('currency');
      setFromCurrency(item.from);
      setToCurrency(item.to);
    }
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="app-main">
        <Navigation activeTab={activeTab} onChangeTab={setActiveTab} />

        {activeTab === 'unit' ? (
          <ConverterWorkspace
            category={activeCategory}
            onCategoryChange={handleCategoryChange}
            amount={unitAmount}
            onAmountChange={setUnitAmount}
            fromUnit={fromUnit}
            onFromUnitChange={setFromUnit}
            toUnit={toUnit}
            onToUnitChange={setToUnit}
            isFavorite={isCurrentFavorite}
            onToggleFavorite={handleToggleFavorite}
            onRecordHistory={handleRecordHistory}
            onNotify={showNotification}
          />
        ) : (
          <CurrencyConverter
            amount={currencyAmount}
            onAmountChange={setCurrencyAmount}
            fromCurrency={fromCurrency}
            onFromCurrencyChange={setFromCurrency}
            toCurrency={toCurrency}
            onToCurrencyChange={setToCurrency}
            rates={exchangeRates}
            providerDate={providerDate}
            lastFetched={lastFetched}
            isLoading={isLoadingRates}
            errorMessage={currencyError}
            onRefreshRates={() => loadRates(fromCurrency, true)}
            isFavorite={isCurrentFavorite}
            onToggleFavorite={handleToggleFavorite}
            onRecordHistory={handleRecordHistory}
            onNotify={showNotification}
          />
        )}

        <section className="popular-section" aria-label="Popular conversions">
          <span className="popular-label">Popular:</span>
          <div className="popular-list">
            {POPULAR_CONVERSIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="popular-pill"
                onClick={() => handlePopularClick(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <div className="panels-grid">
          <Favorites
            favorites={favorites}
            onSelect={handleSelectFavorite}
            onRemove={handleRemoveFavorite}
          />
          <RecentHistory
            history={recentHistory}
            onSelect={handleSelectHistory}
            onClear={handleClearHistory}
          />
        </div>
      </main>

      <Notification
        notification={notification}
        onDismiss={() => setNotification(null)}
      />
    </div>
  );
}