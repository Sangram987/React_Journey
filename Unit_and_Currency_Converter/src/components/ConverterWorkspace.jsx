import { useMemo, useEffect, useRef } from 'react';
import { Copy, Star, X } from 'lucide-react';
import { UNIT_CATEGORIES, convertUnit, getUnitOptions } from '../utils/unitConversions';
import { formatNumber, formatRawValue } from '../utils/formatNumber';
import SearchableSelect from './SearchableSelect';
import SwapButton from './SwapButton';

export default function ConverterWorkspace({
  category,
  onCategoryChange,
  amount,
  onAmountChange,
  fromUnit,
  onFromUnitChange,
  toUnit,
  onToUnitChange,
  isFavorite,
  onToggleFavorite,
  onRecordHistory,
  onNotify,
}) {
  const categoryConfig = UNIT_CATEGORIES[category];
  const unitOptions = useMemo(() => getUnitOptions(category), [category]);
  const lastSavedKeyRef = useRef('');

  const inputError = useMemo(() => {
    if (amount === '') return '';
    const num = Number(amount);
    if (Number.isNaN(num)) return 'Please enter a valid number.';
    if (!categoryConfig.isTemperature && num < 0) {
      return 'Value cannot be negative for this category.';
    }
    return '';
  }, [amount, categoryConfig]);

  const convertedRaw = useMemo(() => {
    if (amount === '' || inputError) return null;
    return convertUnit(amount, category, fromUnit, toUnit);
  }, [amount, category, fromUnit, toUnit, inputError]);

  const convertedFormatted = convertedRaw !== null ? formatNumber(convertedRaw) : '—';

  const fromMeta = categoryConfig.units[fromUnit];
  const toMeta = categoryConfig.units[toUnit];

  // Save meaningful completed conversions after user pauses typing
  useEffect(() => {
    if (amount === '' || inputError || convertedRaw === null) return;
    if (fromUnit === toUnit) return;

    const timer = setTimeout(() => {
      const signature = `unit:${category}:${amount}:${fromUnit}:${toUnit}`;
      if (signature === lastSavedKeyRef.current) return;
      lastSavedKeyRef.current = signature;

      onRecordHistory({
        type: 'unit',
        category,
        categoryLabel: categoryConfig.label,
        amount: String(amount),
        amountFormatted: formatNumber(amount),
        fromUnit,
        fromSymbol: fromMeta.symbol,
        toUnit,
        toSymbol: toMeta.symbol,
        resultFormatted: convertedFormatted,
      });
    }, 900);

    return () => clearTimeout(timer);
  }, [
    amount,
    inputError,
    convertedRaw,
    convertedFormatted,
    category,
    categoryConfig.label,
    fromUnit,
    toUnit,
    fromMeta,
    toMeta,
    onRecordHistory,
  ]);

  const handleSwap = () => {
    const prevFrom = fromUnit;
    const prevTo = toUnit;
    onFromUnitChange(prevTo);
    onToUnitChange(prevFrom);
    if (convertedRaw !== null && !inputError) {
      onAmountChange(formatRawValue(convertedRaw));
    }
  };

  const handleCopyResult = async () => {
    if (convertedRaw === null || inputError) return;
    const text = `${formatNumber(amount)} ${fromMeta.label} = ${convertedFormatted} ${toMeta.label}`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Result copied successfully!', 'success');
    } catch {
      onNotify('Could not access clipboard. Please copy manually.', 'error');
    }
  };

  return (
    <div className="workspace-card">
      <div className="category-bar" role="tablist" aria-label="Unit categories">
        {Object.values(UNIT_CATEGORIES).map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`category-chip ${category === cat.id ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {categoryConfig.note && (
        <p className="workspace-note">{categoryConfig.note}</p>
      )}

      <div className="converter-grid">
        <div className="converter-side">
          <div className="amount-field-group">
            <label className="field-label" htmlFor="unit-amount">
              Amount
            </label>
            <div className="input-with-action">
              <input
                id="unit-amount"
                type="number"
                step="any"
                inputMode="decimal"
                value={amount}
                onChange={(e) => onAmountChange(e.target.value)}
                placeholder="Enter value"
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
            id="unit-from"
            label="From"
            options={unitOptions}
            value={fromUnit}
            onChange={onFromUnitChange}
          />
        </div>

        <div className="swap-column">
          <SwapButton onSwap={handleSwap} />
        </div>

        <div className="converter-side">
          <div className="result-box">
            <span className="field-label">Converted Result</span>
            <div className="result-value" aria-live="polite">
              <span>{convertedFormatted}</span>
              {convertedRaw !== null && (
                <span className="result-unit">{toMeta?.symbol}</span>
              )}
            </div>
          </div>

          <SearchableSelect
            id="unit-to"
            label="To"
            options={unitOptions}
            value={toUnit}
            onChange={onToUnitChange}
          />
        </div>
      </div>

      <div className="workspace-footer">
        <div className="formula-hint">
          {convertedRaw !== null && !inputError && (
            <span>
              {formatNumber(amount)} {fromMeta.label} = <strong>{convertedFormatted} {toMeta.label}</strong>
            </span>
          )}
        </div>
        <div className="workspace-actions">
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
            disabled={convertedRaw === null || Boolean(inputError)}
          >
            <Copy size={15} />
            <span>Copy Result</span>
          </button>
        </div>
      </div>
    </div>
  );
}