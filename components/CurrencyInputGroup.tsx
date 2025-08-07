import React from 'react';
import type { Currency } from '../types';

interface CurrencyInputGroupProps {
  label: string;
  amount: string;
  onAmountChange: (value: string) => void;
  selectedCurrency: string;
  onCurrencyChange: (currencyCode: string) => void;
  currencies: Currency[];
  isAmountDisabled?: boolean;
}

const CurrencyInputGroup: React.FC<CurrencyInputGroupProps> = ({
  label,
  amount,
  onAmountChange,
  selectedCurrency,
  onCurrencyChange,
  currencies,
  isAmountDisabled = false,
}) => {
  return (
    <div className="w-full">
      <label htmlFor={label} className="block text-sm font-medium text-slate-400">
        {label}
      </label>
      <div className="mt-1 relative rounded-lg shadow-sm bg-slate-800 flex border border-slate-700 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500 transition-colors">
        <div className="relative flex-grow focus-within:z-10">
           <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-lg">$</span>
          <input
            type="text"
            inputMode="decimal"
            name={label}
            id={label}
            className="block w-full rounded-none rounded-l-lg pl-8 pr-4 py-3 text-xl bg-transparent text-white border-0 border-r border-slate-700 focus:ring-0 disabled:opacity-60"
            placeholder="0.00"
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            disabled={isAmountDisabled}
            aria-label={`${label} amount`}
          />
        </div>
        <div className="relative">
          <select
            value={selectedCurrency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="h-full py-0 pl-2 pr-8 border-transparent bg-transparent text-white text-lg rounded-r-lg focus:ring-0 focus:border-0 appearance-none"
            aria-label={`${label} currency`}
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code} className="bg-slate-800 text-white">
                {currency.code}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default CurrencyInputGroup;
