import { useSelector } from 'react-redux';
import { formatCurrency } from '../utils/formatters';

export const useCurrency = () => {
  const currency = useSelector((state) => state.settings?.currency || 'GHS');
  
  const format = (amount) => formatCurrency(amount, currency);
  
  return { currency, format };
};