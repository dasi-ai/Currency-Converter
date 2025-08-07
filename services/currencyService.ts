import type { Currency, ConversionResult } from '../types';

const API_BASE_URL = 'https://api.frankfurter.app';

export const fetchCurrencySymbols = async (): Promise<Currency[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/currencies`);
    if (!response.ok) {
      throw new Error('Failed to fetch currency symbols');
    }
    const data: { [key: string]: string } = await response.json();

    const currencies = Object.entries(data).map(([code, name]) => ({
      code,
      name,
    }));
    // EUR is the base currency for this API and is not in the /currencies list.
    // We add it manually for a complete list.
    currencies.push({ code: 'EUR', name: 'Euro' });
    
    return currencies.sort((a, b) => a.code.localeCompare(b.code));
  } catch (error) {
    console.error("Error fetching currency symbols:", error);
    throw error;
  }
};

export const convertCurrency = async (from: string, to: string, amount: number): Promise<ConversionResult | null> => {
    if (isNaN(amount) || amount <= 0) {
        return null;
    }
    if (from === to) {
        return { convertedAmount: amount, rate: 1, date: new Date().toISOString().split('T')[0] };
    }
  try {
    const url = new URL(`${API_BASE_URL}/latest`);
    url.searchParams.append('amount', amount.toString());
    url.searchParams.append('from', from);
    url.searchParams.append('to', to);
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Currency conversion request failed');
    }
    const data = await response.json();
    if (!data.rates || !data.rates[to]) {
        throw new Error('API did not return a valid rate for the selected currency.');
    }
    
    const convertedAmount = data.rates[to];
    const rate = convertedAmount / amount;

    return {
      convertedAmount,
      rate,
      date: data.date,
    };
  } catch (error) {
    console.error("Error converting currency:", error);
    throw error;
  }
};
