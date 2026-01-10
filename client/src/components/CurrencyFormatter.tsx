import React from 'react';

interface CurrencyFormatterProps {
  amount: number | string;
  currency?: string;
  language?: string;
  className?: string;
}

export const CurrencyFormatter: React.FC<CurrencyFormatterProps> = ({ 
  amount, 
  currency = 'USD', 
  language = 'en',
  className = '' 
}) => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Safe handling for invalid numbers
  if (isNaN(numAmount)) {
    return <span className={className}>-</span>;
  }

  try {
    const formatted = new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(numAmount);

    return <span className={className}>{formatted}</span>;
  } catch (e) {
    // Fallback if currency code is invalid
    return <span className={className}>{numAmount} {currency}</span>;
  }
};
