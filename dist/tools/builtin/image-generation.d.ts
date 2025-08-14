import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class ImageGenerationTool extends BaseTool {
    private openai?;
    constructor();
    getConfig(): ToolConfig;
    validate(params: Record<string, any>): boolean;
    execute(params: Record<string, any>): Promise<any>;
    private enhancePrompt;
    transform(result: any): any;
    private prepareSocialMediaVersions;
    private generateCaption;
    private generateHashtags;
    private generateAccessibilityInfo;
    private generateAltText;
    private generateDescription;
    private analyzeColors;
    private generateSuggestions;
}
