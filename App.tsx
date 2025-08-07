import React, { useState, useEffect, useCallback } from 'react';
import { fetchCurrencySymbols, convertCurrency } from './services/currencyService';
import type { Currency, ConversionResult } from './types';
import CurrencyInputGroup from './components/CurrencyInputGroup';
import SwapIcon from './components/SwapIcon';
import Loader from './components/Loader';

const App: React.FC = () => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [amount, setAmount] = useState<string>('100');
  const [conversionResult, setConversionResult] = useState<ConversionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isCurrenciesLoading, setIsCurrenciesLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        setError(null);
        setIsCurrenciesLoading(true);
        const symbols = await fetchCurrencySymbols();
        setCurrencies(symbols);
      } catch (err) {
        setError('Could not load currencies. Please try again later.');
        console.error(err);
      } finally {
        setIsCurrenciesLoading(false);
      }
    };
    loadCurrencies();
  }, []);

  const handleConversion = useCallback(async () => {
    const numericAmount = parseFloat(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      setConversionResult(null);
      return;
    }

    setIsProcessing(true);
    setError(null);
    try {
      const result = await convertCurrency(fromCurrency, toCurrency, numericAmount);
      setConversionResult(result);
    } catch (err) {
      setError('Conversion failed. Please try again.');
      setConversionResult(null);
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }, [amount, fromCurrency, toCurrency]);

  useEffect(() => {
    const conversionTimeout = setTimeout(() => {
        handleConversion();
    }, 500);

    return () => clearTimeout(conversionTimeout);
  }, [amount, fromCurrency, toCurrency, handleConversion]);

  const handleSwapCurrencies = () => {
    const newFrom = toCurrency;
    const newTo = fromCurrency;
    const newAmount = conversionResult ? conversionResult.convertedAmount.toFixed(2) : '';

    setFromCurrency(newFrom);
    setToCurrency(newTo);
    setAmount(newAmount);
  };
  
  const handleAmountChange = (newAmount: string) => {
    if (newAmount === '' || /^[0-9]*\.?[0-9]*$/.test(newAmount)) {
      setAmount(newAmount);
    }
  };

  const convertedAmountDisplay = conversionResult ? conversionResult.convertedAmount.toFixed(2) : '';

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 font-sans">
      <main className="w-full max-w-md mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 md:p-8 shadow-2xl border border-slate-700">
          <header className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300">
              Currency Converter
            </h1>
            <p className="text-slate-400 mt-2">Real-time exchange rates at your fingertips.</p>
          </header>
          
          {isCurrenciesLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader />
              <p className="ml-4 text-slate-300">Loading currencies...</p>
            </div>
          ) : (
            <div>
              <div className="space-y-4">
                <CurrencyInputGroup
                  label="Amount"
                  amount={amount}
                  onAmountChange={handleAmountChange}
                  selectedCurrency={fromCurrency}
                  onCurrencyChange={setFromCurrency}
                  currencies={currencies}
                />

                <div className="flex items-center justify-center my-1">
                   <button
                    type="button"
                    onClick={handleSwapCurrencies}
                    className="p-2 rounded-full bg-slate-700 hover:bg-sky-600 text-slate-300 hover:text-white transition-all duration-300 transform hover:rotate-180 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
                    aria-label="Swap currencies"
                  >
                    <SwapIcon />
                  </button>
                </div>

                <CurrencyInputGroup
                  label="Converted to"
                  amount={convertedAmountDisplay}
                  onAmountChange={() => {}}
                  selectedCurrency={toCurrency}
                  onCurrencyChange={setToCurrency}
                  currencies={currencies}
                  isAmountDisabled={true}
                />
              </div>
              
              <div className="pt-6 text-center min-h-[7rem] flex flex-col items-center justify-center" aria-live="polite">
                {isProcessing ? (
                    <div className="flex items-center text-slate-400">
                        <Loader />
                        <span className="ml-3">Fetching latest rates...</span>
                    </div>
                ) : conversionResult && !error ? (
                    <div className="text-slate-300">
                        <p className="text-3xl font-bold text-white">{convertedAmountDisplay} {toCurrency}</p>
                        <p className="text-sm text-slate-400 mt-1 font-mono">
                            1 {fromCurrency} = {conversionResult.rate.toFixed(4)} {toCurrency}
                        </p>
                         <p className="text-xs text-slate-500 mt-2">
                            Last updated: {conversionResult.date}
                        </p>
                    </div>
                ) : (
                   !error && <p className="text-slate-500">Enter an amount to see the conversion.</p>
                )}
              </div>

              {error && (
                <div role="alert" className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>
        <footer className="text-center mt-8 text-slate-500 text-sm">
            <p>Powered by <a href="https://www.frankfurter.app" target="_blank" rel="noopener noreferrer" className="underline hover:text-sky-400">Frankfurter API</a></p>
        </footer>
      </main>
    </div>
  );
};

export default App;
