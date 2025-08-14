import { HistoryService } from '../services/history.service';
import type { AgentConfig } from '../types/agent.types';
export declare class APIServer {
    private app;
    private historyService;
    private config;
    private server;
    constructor(historyService: HistoryService, config: AgentConfig);
    private setupRoutes;
    start(): void;
    stop(): void;
}
