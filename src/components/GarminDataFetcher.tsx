import React, { useState } from 'react';
import { GarminService } from '../services/garminService';
import type { TrainingEvent, TargetEvent } from '../types';

interface GarminDataFetcherProps {
  onDataFetched: (data: {
    pastSchedule: TrainingEvent[];
    targetEvent: TargetEvent | null;
    healthMetrics: any;
  }) => void;
}

export const GarminDataFetcher: React.FC<GarminDataFetcherProps> = ({ onDataFetched }) => {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const [targetEventInput, setTargetEventInput] = useState({
    name: '',
    date: '',
    type: 'Race',
    distance: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFetchData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const garminService = new GarminService();

      // Fetch activities and health metrics
      const [activities, healthMetrics] = await Promise.all([
        garminService.getActivities(dateRange.start, dateRange.end),
        garminService.getHealthMetrics()
      ]);

      // Transform activities to training events
      const pastSchedule = garminService.transformActivitiesToEvents(activities);

      // Create target event from user input
      const targetEvent = targetEventInput.name && targetEventInput.date ? {
        name: targetEventInput.name,
        date: targetEventInput.date,
        type: targetEventInput.type,
        distance: targetEventInput.distance
      } : null;

      onDataFetched({ pastSchedule, targetEvent, healthMetrics });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch Garmin data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="garmin-fetcher">
      <h3>Fetch Training Data</h3>

      <div className="form-section">
        <h4>Training History Range</h4>
        <div className="date-range">
          <div>
            <label>From:</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div>
            <label>To:</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h4>Target Event</h4>
        <div className="target-event-form">
          <input
            type="text"
            placeholder="Event name (e.g., Boston Marathon)"
            value={targetEventInput.name}
            onChange={(e) => setTargetEventInput({ ...targetEventInput, name: e.target.value })}
          />
          <input
            type="date"
            placeholder="Event date"
            value={targetEventInput.date}
            onChange={(e) => setTargetEventInput({ ...targetEventInput, date: e.target.value })}
          />
          <select
            value={targetEventInput.type}
            onChange={(e) => setTargetEventInput({ ...targetEventInput, type: e.target.value })}
          >
            <option value="Race">Race</option>
            <option value="Training Event">Training Event</option>
            <option value="Fun Run">Fun Run</option>
          </select>
          <input
            type="text"
            placeholder="Distance (e.g., 13.1 miles)"
            value={targetEventInput.distance}
            onChange={(e) => setTargetEventInput({ ...targetEventInput, distance: e.target.value })}
          />
        </div>
      </div>

      <button
        onClick={handleFetchData}
        disabled={isLoading || !targetEventInput.name || !targetEventInput.date}
        className="primary-button"
      >
        {isLoading ? 'Fetching from Garmin...' : 'Fetch Training Data'}
      </button>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
};
