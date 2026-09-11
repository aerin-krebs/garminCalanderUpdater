import Anthropic from '@anthropic-ai/sdk';
import type { TrainingEvent, TargetEvent } from '../types';
import { parseCSVString } from '../utils/csvUtils';

export class ClaudeService {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({
      apiKey,
      dangerouslyAllowBrowser: true, // Note: In production, use a backend proxy
    });
  }

  async generateUpdatedSchedule(
    targetEvent: TargetEvent,
    pastSchedule: TrainingEvent[],
    healthMetrics?: any
  ): Promise<TrainingEvent[]> {
    const prompt = this.buildPrompt(targetEvent, pastSchedule, healthMetrics);

    const message = await this.client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract CSV from response
    const csvMatch = responseText.match(/```csv\n([\s\S]*?)\n```/) ||
                     responseText.match(/```\n([\s\S]*?)\n```/);

    if (csvMatch && csvMatch[1]) {
      return parseCSVString(csvMatch[1]);
    }

    // If no code block, try to parse the entire response as CSV
    try {
      return parseCSVString(responseText);
    } catch (error) {
      throw new Error('Failed to parse training schedule from Claude response');
    }
  }

  private buildPrompt(
    targetEvent: TargetEvent,
    pastSchedule: TrainingEvent[],
    healthMetrics?: any
  ): string {
    const pastScheduleText = pastSchedule
      .map((e) => {
        const hrInfo = e.garminData?.averageHR ? ` (Avg HR: ${e.garminData.averageHR} bpm)` : '';
        return `${e.date}: ${e.activity} - ${e.duration || ''} ${e.distance || ''}${hrInfo}`;
      })
      .join('\n');

    const metricsText = healthMetrics ? `
HEALTH METRICS:
- Training Readiness: ${healthMetrics.trainingReadiness || 'N/A'}/100
- Resting HR: ${healthMetrics.restingHR || 'N/A'} bpm
- HRV: ${healthMetrics.hrv || 'N/A'}
- Sleep Score: ${healthMetrics.sleepScore || 'N/A'}/100
` : '';

    return `You are an expert running coach with access to detailed physiological training data. I need you to create an optimized training schedule based on the following information:

TARGET EVENT:
- Event: ${targetEvent.name}
- Date: ${targetEvent.date}
- Type: ${targetEvent.type}
- Distance: ${targetEvent.distance || 'Not specified'}

PAST TRAINING HISTORY (${pastSchedule.length} activities):
${pastScheduleText}
${metricsText}

Please create a comprehensive training schedule from today until the target event date. The schedule should:
1. Build appropriately towards the target event
2. Take into account the athlete's past training patterns
3. Incorporate the feedback from last week (adjust intensity, volume, or recovery as needed)
4. Include a proper taper period before the event
5. Balance hard training days with recovery days

Please provide the schedule as a CSV with the following columns:
- date (YYYY-MM-DD format)
- activity (e.g., "Easy Run", "Long Run", "Intervals", "Rest", "Cross Training")
- duration (e.g., "45 min", "1 hour")
- distance (e.g., "5 miles", "10K")
- notes (any specific instructions or focus areas)

Format your response as a CSV code block like this:
\`\`\`csv
date,activity,duration,distance,notes
2024-01-15,Easy Run,30 min,3 miles,Focus on easy pace
\`\`\``;
  }
}
