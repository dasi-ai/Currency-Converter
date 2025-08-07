export interface Currency {
  code: string;
  name: string;
}

export interface ConversionResult {
  convertedAmount: number;
  rate: number;
  date: string;
}
