import express, { Request, Response } from 'express';
import { getGarminMcpService } from '../services/garminMcp.service';

const router = express.Router();

// Initialize MCP service
router.post('/init', async (req: Request, res: Response) => {
  try {
    const mcpService = getGarminMcpService();
    await mcpService.initialize();
    res.json({ success: true, message: 'Garmin MCP initialized' });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get activities in date range
router.get('/activities', async (req: Request, res: Response) => {
  try {
    const { start, end, limit } = req.query;

    if (!start || !end) {
      return res.status(400).json({
        error: 'start and end dates are required'
      });
    }

    const mcpService = getGarminMcpService();
    const activities = await mcpService.getActivities(
      start as string,
      end as string,
      limit ? parseInt(limit as string) : 100
    );

    res.json({ success: true, activities });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get health stats for a specific date
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        error: 'date is required (YYYY-MM-DD format)'
      });
    }

    const mcpService = getGarminMcpService();
    const stats = await mcpService.getStats(date as string);

    res.json({ success: true, stats });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get training readiness
router.get('/training-readiness', async (req: Request, res: Response) => {
  try {
    const mcpService = getGarminMcpService();
    const readiness = await mcpService.getTrainingReadiness();

    res.json({ success: true, readiness });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get sleep data
router.get('/sleep', async (req: Request, res: Response) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        error: 'date is required (YYYY-MM-DD format)'
      });
    }

    const mcpService = getGarminMcpService();
    const sleepData = await mcpService.getSleepData(date as string);

    res.json({ success: true, sleepData });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get HRV data
router.get('/hrv', async (req: Request, res: Response) => {
  try {
    const mcpService = getGarminMcpService();
    const hrvData = await mcpService.getHrvData();

    res.json({ success: true, hrvData });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Upload workout to Garmin
router.post('/upload-workout', async (req: Request, res: Response) => {
  try {
    const { workout } = req.body;

    if (!workout) {
      return res.status(400).json({
        error: 'workout data is required'
      });
    }

    const mcpService = getGarminMcpService();
    const result = await mcpService.uploadWorkout(workout);

    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
