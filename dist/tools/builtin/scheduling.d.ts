import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class SchedulingTool extends BaseTool {
    getConfig(): ToolConfig;
    execute(params: Record<string, any>): Promise<any>;
    private scheduleContent;
    private rescheduleContent;
    private cancelScheduled;
    private listScheduled;
    private optimizeSchedule;
    private analyzeOptimalTiming;
    private estimateReach;
    private getTimingRecommendations;
    private getOptimalPostingTimes;
    private calculateTimingScore;
    private getHourMultiplier;
    private getDayMultiplier;
    private analyzeCurrentSchedule;
}
