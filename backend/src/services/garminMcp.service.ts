import { spawn, ChildProcess } from 'child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { GarminActivity, GarminHealthMetrics, MCPToolResult } from '../types/garmin.types';

export class GarminMcpService {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private serverProcess: ChildProcess | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('MCP service already initialized');
      return;
    }

    try {
      console.log('Spawning Garmin MCP server...');

      // Spawn the Python MCP server using uvx
      this.serverProcess = spawn('uvx', [
        '--python',
        '3.12',
        '--from',
        'git+https://github.com/Taxuspt/garmin_mcp',
        'garmin-mcp'
      ], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      // Log stderr for debugging
      this.serverProcess.stderr?.on('data', (data) => {
        console.error('MCP Server stderr:', data.toString());
      });

      this.serverProcess.on('error', (error) => {
        console.error('Failed to start MCP server:', error);
        throw error;
      });

      // Create transport
      this.transport = new StdioClientTransport({
        command: this.serverProcess,
      });

      // Create client
      this.client = new Client({
        name: 'garmin-training-backend',
        version: '1.0.0'
      }, {
        capabilities: {}
      });

      console.log('Connecting to MCP server...');
      await this.client.connect(this.transport);

      this.isInitialized = true;
      console.log('✓ Garmin MCP service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Garmin MCP service:', error);
      this.cleanup();
      throw error;
    }
  }

  async getActivities(startDate: string, endDate: string, limit: number = 100): Promise<GarminActivity[]> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'get_activities',
        arguments: {
          start_date: startDate,
          end_date: endDate,
          limit
        }
      }) as MCPToolResult;

      // Parse the result
      const text = result.content[0]?.text;
      if (!text) {
        return [];
      }

      return JSON.parse(text);
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  }

  async getStats(date: string): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'get_stats',
        arguments: { date }
      }) as MCPToolResult;

      const text = result.content[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }

  async getTrainingReadiness(): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'get_training_readiness',
        arguments: {}
      }) as MCPToolResult;

      const text = result.content[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('Error fetching training readiness:', error);
      throw error;
    }
  }

  async getSleepData(date: string): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'get_sleep_data',
        arguments: { date }
      }) as MCPToolResult;

      const text = result.content[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('Error fetching sleep data:', error);
      throw error;
    }
  }

  async getHrvData(): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'get_hrv_data',
        arguments: {}
      }) as MCPToolResult;

      const text = result.content[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('Error fetching HRV data:', error);
      throw error;
    }
  }

  async uploadWorkout(workout: any): Promise<any> {
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const result = await this.client.callTool({
        name: 'upload_workout',
        arguments: { workout }
      }) as MCPToolResult;

      const text = result.content[0]?.text;
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('Error uploading workout:', error);
      throw error;
    }
  }

  cleanup(): void {
    if (this.client) {
      this.client.close();
      this.client = null;
    }
    if (this.serverProcess) {
      this.serverProcess.kill();
      this.serverProcess = null;
    }
    this.transport = null;
    this.isInitialized = false;
  }
}

// Singleton instance
let garminMcpInstance: GarminMcpService | null = null;

export const getGarminMcpService = (): GarminMcpService => {
  if (!garminMcpInstance) {
    garminMcpInstance = new GarminMcpService();
  }
  return garminMcpInstance;
};
