import Papa from 'papaparse';
import type { TrainingEvent } from '../types';

export const generateCSV = (events: TrainingEvent[]): string => {
  const csv = Papa.unparse(events, {
    columns: ['date', 'activity', 'duration', 'distance', 'notes'],
    header: true,
  });
  return csv;
};

export const downloadCSV = (csv: string, filename: string = 'training_schedule.csv') => {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const parseCSVString = (csvString: string): TrainingEvent[] => {
  const result = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
  });

  return result.data as TrainingEvent[];
};
