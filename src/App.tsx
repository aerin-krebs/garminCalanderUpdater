import { useState } from 'react';
import { ClaudeAuth } from './components/ClaudeAuth';
import { GoogleAuth } from './components/GoogleAuth';
import { GarminConnect } from './components/GarminConnect';
import { GarminDataFetcher } from './components/GarminDataFetcher';
import { useAuth } from './contexts/AuthContext';
import type { TrainingEvent, TargetEvent } from './types';
import { ClaudeService } from './services/claudeService';
import { GoogleCalendarService } from './services/googleCalendarService';
import { generateCSV, downloadCSV } from './utils/csvUtils';
import './App.css';

function App() {
  const { isClaudeAuthenticated, isGoogleAuthenticated, claudeApiKey, googleAccessToken } = useAuth();

  const [targetEvent, setTargetEvent] = useState<TargetEvent | null>(null);
  const [pastSchedule, setPastSchedule] = useState<TrainingEvent[]>([]);
  const [healthMetrics, setHealthMetrics] = useState<any>(null);
  const [updatedSchedule, setUpdatedSchedule] = useState<TrainingEvent[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [garminAuthenticated, setGarminAuthenticated] = useState(false);

  const canGenerate = targetEvent && pastSchedule.length > 0 && isClaudeAuthenticated;
  const canSync = updatedSchedule.length > 0 && isGoogleAuthenticated;

  const handleGarminDataFetched = (data: {
    pastSchedule: TrainingEvent[];
    targetEvent: TargetEvent | null;
    healthMetrics: any;
  }) => {
    setPastSchedule(data.pastSchedule);
    setTargetEvent(data.targetEvent);
    setHealthMetrics(data.healthMetrics);
    setStatus(`Loaded ${data.pastSchedule.length} activities from Garmin`);
  };

  const handleGenerateSchedule = async () => {
    if (!canGenerate || !claudeApiKey || !targetEvent) return;

    setIsProcessing(true);
    setError('');
    setStatus('Generating optimized training schedule with Claude AI...');

    try {
      const claudeService = new ClaudeService(claudeApiKey);
      const schedule = await claudeService.generateUpdatedSchedule(
        targetEvent,
        pastSchedule,
        healthMetrics
      );

      setUpdatedSchedule(schedule);
      setStatus(`Successfully generated ${schedule.length} training events!`);
    } catch (err: any) {
      setError(`Failed to generate schedule: ${err.message}`);
      setStatus('');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadCSV = () => {
    if (updatedSchedule.length === 0) return;

    const csv = generateCSV(updatedSchedule);
    downloadCSV(csv, `training_schedule_${targetEvent?.name || 'updated'}.csv`);
    setStatus('CSV downloaded successfully!');
  };

  const handleSyncToCalendar = async () => {
    if (!canSync || !googleAccessToken) return;

    setIsProcessing(true);
    setError('');
    setStatus('Creating calendar and syncing events...');

    try {
      const calendarService = new GoogleCalendarService(googleAccessToken);
      await calendarService.syncScheduleToCalendar(
        updatedSchedule,
        `Training for ${targetEvent?.name || 'Event'}`
      );

      setStatus(`Successfully synced ${updatedSchedule.length} events to Google Calendar!`);
    } catch (err: any) {
      setError(`Failed to sync to calendar: ${err.message}`);
      setStatus('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Training Schedule Manager</h1>
        <p className="subtitle">
          Connect Garmin, generate AI-optimized schedules, and sync to Google Calendar
        </p>
      </header>

      <main className="app-main">
        {/* Step 1: Authentication */}
        <section className="section auth-section">
          <h2>Step 1: Connect Your Accounts</h2>
          <div className="auth-container">
            {!garminAuthenticated ? (
              <GarminConnect onAuthenticated={() => setGarminAuthenticated(true)} />
            ) : (
              <div className="auth-card authenticated">
                <h3>⌚ Garmin Connect</h3>
                <p className="status-text">✓ Connected</p>
              </div>
            )}
            <ClaudeAuth />
            <GoogleAuth />
          </div>
        </section>

        {/* Step 2: Fetch Training Data */}
        {garminAuthenticated && (
          <section className="section upload-section">
            <h2>Step 2: Load Your Training Data</h2>
            <GarminDataFetcher onDataFetched={handleGarminDataFetched} />

            {pastSchedule.length > 0 && targetEvent && (
              <div className="data-summary">
                <h3>Training Data Loaded</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="label">Target Event:</span>
                    <span className="value">{targetEvent.name} ({targetEvent.date})</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Activities Loaded:</span>
                    <span className="value">{pastSchedule.length}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Total Distance:</span>
                    <span className="value">
                      {pastSchedule.reduce((sum, e) => {
                        const miles = parseFloat(e.distance?.split(' ')[0] || '0');
                        return sum + miles;
                      }, 0).toFixed(1)} miles
                    </span>
                  </div>
                  {healthMetrics?.trainingReadiness && (
                    <div className="summary-item">
                      <span className="label">Training Readiness:</span>
                      <span className="value">{healthMetrics.trainingReadiness}/100</span>
                    </div>
                  )}
                </div>

                <div className="schedule-preview">
                  <h4>Recent Activities</h4>
                  <div className="schedule-list">
                    {pastSchedule.slice(0, 5).map((event, idx) => (
                      <div key={idx} className="schedule-item">
                        <span className="date">{event.date}</span>
                        <span className="activity">{event.activity}</span>
                        <span className="details">
                          {event.duration} {event.distance && `• ${event.distance}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Step 3: Generate Schedule */}
        {canGenerate && (
          <section className="section generate-section">
            <h2>Step 3: Generate AI-Optimized Schedule</h2>
            <button
              onClick={handleGenerateSchedule}
              disabled={isProcessing}
              className="primary-button"
            >
              {isProcessing ? 'Generating with Claude AI...' : 'Generate Training Schedule'}
            </button>
          </section>
        )}

        {/* Step 4: Review & Sync */}
        {updatedSchedule.length > 0 && (
          <section className="section results-section">
            <h2>Step 4: Review & Sync to Calendar</h2>
            <div className="schedule-preview">
              <h3>Your Optimized Training Schedule ({updatedSchedule.length} events)</h3>
              <div className="schedule-list">
                {updatedSchedule.slice(0, 10).map((event, idx) => (
                  <div key={idx} className="schedule-item">
                    <span className="date">{event.date}</span>
                    <span className="activity">{event.activity}</span>
                    <span className="details">
                      {event.duration} {event.distance && `• ${event.distance}`}
                    </span>
                    {event.notes && (
                      <span className="notes">{event.notes}</span>
                    )}
                  </div>
                ))}
                {updatedSchedule.length > 10 && (
                  <p className="more-items">
                    ...and {updatedSchedule.length - 10} more activities
                  </p>
                )}
              </div>
            </div>

            <div className="action-buttons">
              <button onClick={handleDownloadCSV} className="secondary-button">
                Download CSV
              </button>
              {isGoogleAuthenticated && (
                <button
                  onClick={handleSyncToCalendar}
                  disabled={isProcessing}
                  className="primary-button"
                >
                  {isProcessing ? 'Syncing...' : 'Sync to Google Calendar'}
                </button>
              )}
            </div>
          </section>
        )}

        {/* Status Messages */}
        {status && <div className="status-message success">{status}</div>}
        {error && <div className="status-message error">{error}</div>}
      </main>

      <footer className="app-footer">
        <p>Powered by Garmin Connect, Claude AI, and Google Calendar API</p>
      </footer>
    </div>
  );
}

export default App;
