import { useMemo, useEffect, useRef } from 'react';
import { Copy, RefreshCw, Star, X, AlertTriangle, Loader2 } from 'lucide-react';
import { CURRENCY_MAP, getCurrencyOptions } from '../utils/currencyService';
import { formatNumber, formatTimestamp } from '../utils/formatNumber';
import SearchableSelect from './SearchableSelect';
import SwapButton from './SwapButton';

export default function CurrencyConverter({
  amount,
  onAmountChange,
  fromCurrency,
  onFromCurrencyChange,
  toCurrency,
  onToCurrencyChange,
  rates,
  providerDate,
  lastFetched,
  isLoading,
  errorMessage,
  onRefreshRates,
  isFavorite,
  onToggleFavorite,
  onRecordHistory,
  onNotify,
}) {
  const options = useMemo(() => getCurrencyOptions(), []);
  const lastSavedKeyRef = useRef('');

  const inputError = useMemo(() => {
    if (amount === '') return '';
    const num = Number(amount);
    if (Number.isNaN(num)) return 'Please enter a valid number.';
    if (num < 0) return 'Amount must be a positive number.';
    return '';
  }, [amount]);

  const exchangeRate = useMemo(() => {
    if (fromCurrency === toCurrency) return 1;
    if (!rates || rates[toCurrency] === undefined) return null;
    return rates[toCurrency];
  }, [rates, fromCurrency, toCurrency]);

  const convertedRaw = useMemo(() => {
    if (amount === '' || inputError || exchangeRate === null) return null;
    return Number(amount) * exchangeRate;
  }, [amount, inputError, exchangeRate]);

  const convertedFormatted = convertedRaw !== null ? formatNumber(convertedRaw, 2) : '—';
  const fromMeta = CURRENCY_MAP[fromCurrency];
  const toMeta = CURRENCY_MAP[toCurrency];

  useEffect(() => {
    if (amount === '' || inputError || convertedRaw === null) return;
    if (fromCurrency === toCurrency) return;

    const timer = setTimeout(() => {
      const signature = `currency:${amount}:${fromCurrency}:${toCurrency}`;
      if (signature === lastSavedKeyRef.current) return;
      lastSavedKeyRef.current = signature;

      onRecordHistory({
        type: 'currency',
        category: 'currency',
        categoryLabel: 'Currency',
        amount: String(amount),
        amountFormatted: formatNumber(amount, 2),
        fromUnit: fromCurrency,
        fromSymbol: fromCurrency,
        toUnit: toCurrency,
        toSymbol: toCurrency,
        resultFormatted: convertedFormatted,
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [
    amount,
    inputError,
    convertedRaw,
    convertedFormatted,
    fromCurrency,
    toCurrency,
    onRecordHistory,
  ]);

  const handleSwap = () => {
    onFromCurrencyChange(toCurrency);
    onToCurrencyChange(fromCurrency);
  };

  const handleCopyResult = async () => {
    if (convertedRaw === null || inputError) return;
    const text = `${formatNumber(amount, 2)} ${fromCurrency} = ${convertedFormatted} ${toCurrency}`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Result copied successfully!', 'success');
    } catch {
      onNotify('Could not access clipboard. Please copy manually.', 'error');
    }
  };

  const handleCopyRate = async () => {
    if (exchangeRate === null) return;
    const text = `1 ${fromCurrency} = ${formatNumber(exchangeRate, 6)} ${toCurrency}`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Exchange rate copied successfully!', 'success');
    } catch {
      onNotify('Could not access clipboard. Please copy manually.', 'error');
    }
  };

  return (
    <div className="workspace-card">
      <div className="rate-status-bar">
        <div className="rate-status-info">
          {isLoading ? (
            <span className="status-loading">
              <Loader2 size={14} className="spin" />
              Fetching latest exchange rates...
            </span>
          ) : errorMessage ? (
            <span className="status-error">
              <AlertTriangle size={14} />
              {errorMessage}
            </span>
          ) : (
            <span className="status-ok">
              Rate source: <strong>Frankfurter (ECB)</strong>
              {providerDate ? ` • Reference date: ${providerDate}` : ''}
              {lastFetched ? ` • Checked ${formatTimestamp(lastFetched)}` : ''}
            </span>
          )}
        </div>
        <button
          type="button"
          className="text-btn"
          onClick={onRefreshRates}
          disabled={isLoading}
        >
          <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
          <span>Refresh Rates</span>
        </button>
      </div>

      <div className="converter-grid">
        <div className="converter-side">
          <div className="amount-field-group">
            <label className="field-label" htmlFor="currency-amount">
              Amount ({fromMeta?.symbol})
            </label>
            <div className="input-with-action">
              <input
                id="currency-amount"
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                value={amount}
                onChange={(e) => onAmountChange(e.target.value)}
                placeholder="Enter amount"
                className={`amount-input ${inputError ? 'has-error' : ''}`}
              />
              {amount !== '' && (
                <button
                  type="button"
                  className="input-clear-btn"
                  onClick={() => onAmountChange('')}
                  aria-label="Clear amount"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            {inputError && <span className="error-text">{inputError}</span>}
          </div>

          <SearchableSelect
            id="currency-from"
            label="From Currency"
            options={options}
            value={fromCurrency}
            onChange={onFromCurrencyChange}
          />
        </div>

        <div className="swap-column">
          <SwapButton onSwap={handleSwap} disabled={isLoading} />
        </div>

        <div className="converter-side">
          <div className="result-box">
            <span className="field-label">Converted Amount ({toMeta?.symbol})</span>
            <div className="result-value" aria-live="polite">
              <span>{isLoading ? 'Loading…' : convertedFormatted}</span>
              {!isLoading && convertedRaw !== null && (
                <span className="result-unit">{toCurrency}</span>
              )}
            </div>
          </div>

          <SearchableSelect
            id="currency-to"
            label="To Currency"
            options={options}
            value={toCurrency}
            onChange={onToCurrencyChange}
          />
        </div>
      </div>

      <div className="workspace-footer">
        <div className="formula-hint">
          {exchangeRate !== null && !errorMessage && (
            <span>
              Exchange rate: <strong>1 {fromCurrency} = {formatNumber(exchangeRate, 6)} {toCurrency}</strong>
            </span>
          )}
        </div>
        <div className="workspace-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleCopyRate}
            disabled={exchangeRate === null || Boolean(errorMessage)}
          >
            <Copy size={15} />
            <span>Copy Rate</span>
          </button>
          <button
            type="button"
            className={`btn-secondary ${isFavorite ? 'favorited' : ''}`}
            onClick={onToggleFavorite}
          >
            <Star size={15} fill={isFavorite ? 'currentColor' : 'none'} />
            <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleCopyResult}
            disabled={convertedRaw === null || Boolean(inputError) || isLoading}
          >
            <Copy size={15} />
            <span>Copy Result</span>
          </button>
        </div>
      </div>
    </div>
  );
}