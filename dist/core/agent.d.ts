import type { AgentConfig, AgentStatus } from '../types/agent.types';
export declare class PolybiousAgent {
    private config;
    private scheduler;
    private historyService;
    private apiServer;
    private startTime;
    private errors;
    constructor(config: AgentConfig);
    start(): Promise<void>;
    stop(): Promise<void>;
    getStatus(): AgentStatus;
    getConfig(): AgentConfig;
    updateConfig(newConfig: Partial<AgentConfig>): void;
    private recordError;
    private setupShutdownHandlers;
}
