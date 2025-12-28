import { useState } from 'react';
import { ClaudeAuth } from './components/ClaudeAuth';
import { GoogleAuth } from './components/GoogleAuth';
import { FileUpload } from './components/FileUpload';
import { useAuth } from './contexts/AuthContext';
import type { TrainingEvent, TargetEvent, WeekFeedback } from './types';
import { ClaudeService } from './services/claudeService';
import { GoogleCalendarService } from './services/googleCalendarService';
import { generateCSV, downloadCSV } from './utils/csvUtils';
import './App.css';

function App() {
  const { isClaudeAuthenticated, isGoogleAuthenticated, claudeApiKey, googleAccessToken, logout } = useAuth();

  const [targetEvent, setTargetEvent] = useState<TargetEvent | null>(null);
  const [pastSchedule, setPastSchedule] = useState<TrainingEvent[]>([]);
  const [weekFeedback, setWeekFeedback] = useState<WeekFeedback | null>(null);
  const [updatedSchedule, setUpdatedSchedule] = useState<TrainingEvent[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');

  const canGenerate = targetEvent && pastSchedule.length > 0 && weekFeedback;
  const canSync = updatedSchedule.length > 0 && isGoogleAuthenticated;

  const handleGenerateSchedule = async () => {
    if (!canGenerate || !claudeApiKey) return;

    setIsProcessing(true);
    setError('');
    setStatus('Generating updated training schedule with Claude...');

    try {
      const claudeService = new ClaudeService(claudeApiKey);
      const schedule = await claudeService.generateUpdatedSchedule(
        targetEvent!,
        pastSchedule,
        weekFeedback!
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
          Upload your training data, let Claude optimize your schedule, and sync to Google Calendar
        </p>
      </header>

      <main className="app-main">
        {/* Authentication Section */}
        <section className="section auth-section">
          <h2>Step 1: Authentication</h2>
          <div className="auth-container">
            <ClaudeAuth />
            <GoogleAuth />
          </div>
          {(isClaudeAuthenticated || isGoogleAuthenticated) && (
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          )}
        </section>

        {/* File Upload Section */}
        {isClaudeAuthenticated && (
          <section className="section upload-section">
            <h2>Step 2: Upload Training Data</h2>
            <div className="upload-container">
              <FileUpload
                type="target"
                onTargetEventParsed={setTargetEvent}
              />
              <FileUpload
                type="schedule"
                onPastScheduleParsed={setPastSchedule}
              />
              <FileUpload
                type="feedback"
                onWeekFeedbackParsed={setWeekFeedback}
              />
            </div>

            <div className="data-summary">
              {targetEvent && (
                <div className="summary-item">
                  ✓ Target Event: {targetEvent.name} ({targetEvent.date})
                </div>
              )}
              {pastSchedule.length > 0 && (
                <div className="summary-item">
                  ✓ Past Schedule: {pastSchedule.length} activities loaded
                </div>
              )}
              {weekFeedback && (
                <div className="summary-item">
                  ✓ Week Feedback: Loaded
                </div>
              )}
            </div>
          </section>
        )}

        {/* Generate Schedule Section */}
        {isClaudeAuthenticated && canGenerate && (
          <section className="section generate-section">
            <h2>Step 3: Generate Updated Schedule</h2>
            <button
              onClick={handleGenerateSchedule}
              disabled={isProcessing}
              className="primary-button"
            >
              {isProcessing ? 'Generating...' : 'Generate Schedule with Claude'}
            </button>
          </section>
        )}

        {/* Results Section */}
        {updatedSchedule.length > 0 && (
          <section className="section results-section">
            <h2>Step 4: Review & Sync</h2>
            <div className="schedule-preview">
              <h3>Updated Training Schedule ({updatedSchedule.length} events)</h3>
              <div className="schedule-list">
                {updatedSchedule.slice(0, 5).map((event, idx) => (
                  <div key={idx} className="schedule-item">
                    <span className="date">{event.date}</span>
                    <span className="activity">{event.activity}</span>
                    <span className="details">
                      {event.duration} {event.distance && `• ${event.distance}`}
                    </span>
                  </div>
                ))}
                {updatedSchedule.length > 5 && (
                  <p className="more-items">
                    ...and {updatedSchedule.length - 5} more activities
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
        <p>
          Powered by Claude AI and Google Calendar API
        </p>
      </footer>
    </div>
  );
}

export default App;
