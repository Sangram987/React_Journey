import { ArrowLeftRight } from 'lucide-react';

export default function Header() {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <ArrowLeftRight size={18} strokeWidth={2.2} />
        </div>
        <div>
          <h1 className="brand-title">CONVERTLY</h1>
          <p className="brand-subtitle">Simple and accurate conversions</p>
        </div>
      </div>
    </header>
  );
}