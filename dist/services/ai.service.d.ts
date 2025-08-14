import type { PersonalityConfig } from '../types/agent.types';
export declare class AIService {
    private client;
    private personality;
    private toolRegistry;
    constructor(personality: PersonalityConfig);
    private filterContent;
    generateTweet(): Promise<string>;
    generateRawTweet(): Promise<string>;
    private selectTweetType;
    private prepareToolsForClaude;
    private handleToolCalls;
    private gatherContextualInformation;
    generateContentWithTools(prompt: string, tools?: string[]): Promise<any>;
    getToolUsageStats(): Record<string, any>;
    configureTool(toolName: string, enabled: boolean): void;
}
