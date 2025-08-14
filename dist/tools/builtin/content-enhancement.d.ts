import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class ContentEnhancementTool extends BaseTool {
    getConfig(): ToolConfig;
    execute(params: Record<string, any>): Promise<any>;
    private addHashtags;
    private addEmojis;
    private improveFormatting;
    private addEngagementElements;
    private analyzeEnhancement;
    private calculateEngagementScore;
    private calculateReadabilityScore;
    private generateSuggestions;
}
