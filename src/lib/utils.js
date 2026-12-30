import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs) => twMerge(clsx(inputs));

export const formatNumber = (value) => (value ? Number(value).toLocaleString('en-US') : '');

export const formatDate = (value) => dayjs(value).format('MM/DD/YYYY');

export const toNumberOr = (value, fallback) =>
  value === '' || Number.isNaN(Number(value)) ? fallback : Number(value);
