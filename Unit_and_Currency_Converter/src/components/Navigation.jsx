import { Ruler, Coins } from 'lucide-react';

export default function Navigation({ activeTab, onChangeTab }) {
  return (
    <nav className="main-nav" aria-label="Conversion mode">
      <button
        type="button"
        className={`nav-tab ${activeTab === 'unit' ? 'active' : ''}`}
        onClick={() => onChangeTab('unit')}
      >
        <Ruler size={16} />
        <span>Unit Converter</span>
      </button>
      <button
        type="button"
        className={`nav-tab ${activeTab === 'currency' ? 'active' : ''}`}
        onClick={() => onChangeTab('currency')}
      >
        <Coins size={16} />
        <span>Currency Converter</span>
      </button>
    </nav>
  );
}