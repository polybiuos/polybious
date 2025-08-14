import type { ToolConfig, ToolHandler, ToolUsageStats } from '../types/agent.types';
export declare class ToolRegistryManager {
    private registry;
    private executionHistory;
    private enabledTools;
    constructor(enabledTools?: string[]);
    private initializeBuiltinTools;
    registerTool(config: ToolConfig, handler: ToolHandler): void;
    executeTool(toolName: string, parameters: Record<string, any>): Promise<any>;
    private updateUsageStats;
    private recordExecution;
    private getRecentCalls;
    getAvailableTools(): string[];
    getToolConfig(toolName: string): ToolConfig | null;
    getToolStats(toolName: string): ToolUsageStats | null;
    getAllStats(): Record<string, ToolUsageStats>;
    getExecutionHistory(toolName: string, limit?: number): any[];
    enableTool(toolName: string): void;
    disableTool(toolName: string): void;
    clearHistory(toolName?: string): void;
}
