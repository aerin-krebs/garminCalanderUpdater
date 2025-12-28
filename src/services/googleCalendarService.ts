import axios from 'axios';
import type { TrainingEvent } from '../types';

export class GoogleCalendarService {
  private accessToken: string;
  private baseUrl = 'https://www.googleapis.com/calendar/v3';

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async createCalendar(calendarName: string = 'Training Schedule'): Promise<string> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/calendars`,
        {
          summary: calendarName,
          description: 'AI-generated training schedule',
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.id;
    } catch (error) {
      console.error('Error creating calendar:', error);
      throw new Error('Failed to create Google Calendar');
    }
  }

  async addEventsToCalendar(calendarId: string, events: TrainingEvent[]): Promise<void> {
    try {
      const eventPromises = events.map((event) => this.createEvent(calendarId, event));
      await Promise.all(eventPromises);
    } catch (error) {
      console.error('Error adding events to calendar:', error);
      throw new Error('Failed to add events to Google Calendar');
    }
  }

  private async createEvent(calendarId: string, event: TrainingEvent): Promise<void> {
    const startDateTime = new Date(event.date);
    startDateTime.setHours(8, 0, 0); // Default to 8 AM

    const endDateTime = new Date(startDateTime);
    const durationMatch = event.duration?.match(/(\d+)\s*(min|hour|hr)/i);

    if (durationMatch) {
      const value = parseInt(durationMatch[1]);
      const unit = durationMatch[2].toLowerCase();

      if (unit === 'min') {
        endDateTime.setMinutes(endDateTime.getMinutes() + value);
      } else {
        endDateTime.setHours(endDateTime.getHours() + value);
      }
    } else {
      // Default 1 hour if duration not specified
      endDateTime.setHours(endDateTime.getHours() + 1);
    }

    const description = [
      event.distance && `Distance: ${event.distance}`,
      event.duration && `Duration: ${event.duration}`,
      event.notes && `Notes: ${event.notes}`,
    ]
      .filter(Boolean)
      .join('\n');

    const calendarEvent = {
      summary: event.activity,
      description,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    };

    try {
      await axios.post(
        `${this.baseUrl}/calendars/${calendarId}/events`,
        calendarEvent,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (error) {
      console.error(`Error creating event for ${event.date}:`, error);
      throw error;
    }
  }

  async syncScheduleToCalendar(
    events: TrainingEvent[],
    calendarName: string = 'Training Schedule'
  ): Promise<string> {
    const calendarId = await this.createCalendar(calendarName);
    await this.addEventsToCalendar(calendarId, events);
    return calendarId;
  }
}
