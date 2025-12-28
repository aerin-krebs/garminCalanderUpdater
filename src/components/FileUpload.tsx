import React, { useState } from 'react';
import Papa from 'papaparse';
import type { TrainingEvent, TargetEvent, WeekFeedback } from '../types';

interface FileUploadProps {
  onTargetEventParsed?: (event: TargetEvent) => void;
  onPastScheduleParsed?: (events: TrainingEvent[]) => void;
  onWeekFeedbackParsed?: (feedback: WeekFeedback) => void;
  type: 'target' | 'schedule' | 'feedback';
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onTargetEventParsed,
  onPastScheduleParsed,
  onWeekFeedbackParsed,
  type,
}) => {
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError('');

    if (type === 'feedback') {
      // For feedback, we'll accept a text file
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const feedback: WeekFeedback = {
          weekStart: '',
          weekEnd: '',
          feedback: text,
        };
        onWeekFeedbackParsed?.(feedback);
      };
      reader.readAsText(file);
    } else {
      // Parse CSV for target event and past schedule
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            if (type === 'target' && results.data.length > 0) {
              const data = results.data[0] as any;
              const event: TargetEvent = {
                name: data.name || data.Name || '',
                date: data.date || data.Date || '',
                type: data.type || data.Type || '',
                distance: data.distance || data.Distance,
              };
              onTargetEventParsed?.(event);
            } else if (type === 'schedule') {
              const events: TrainingEvent[] = results.data.map((row: any) => ({
                date: row.date || row.Date || '',
                activity: row.activity || row.Activity || '',
                duration: row.duration || row.Duration,
                distance: row.distance || row.Distance,
                notes: row.notes || row.Notes,
              }));
              onPastScheduleParsed?.(events);
            }
          } catch (err) {
            setError('Error parsing file. Please check the format.');
          }
        },
        error: (err) => {
          setError(`Error reading file: ${err.message}`);
        },
      });
    }
  };

  const getLabel = () => {
    switch (type) {
      case 'target':
        return 'Target Event (CSV)';
      case 'schedule':
        return 'Past Training Schedule (CSV)';
      case 'feedback':
        return 'Last Week Feedback (TXT)';
    }
  };

  const getAccept = () => {
    return type === 'feedback' ? '.txt' : '.csv';
  };

  return (
    <div className="file-upload">
      <label className="file-upload-label">
        {getLabel()}
        <input
          type="file"
          accept={getAccept()}
          onChange={handleFileUpload}
          className="file-input"
        />
      </label>
      {fileName && <p className="file-name">📄 {fileName}</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
};
