import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class SentimentAnalysisTool extends BaseTool {
    private analyzer;
    constructor();
    getConfig(): ToolConfig;
    validate(params: Record<string, any>): boolean;
    execute(params: Record<string, any>): Promise<any>;
    private analyzeSentiment;
    private calculatePolarity;
    private calculateConfidence;
    private categorizeSentiment;
    private analyzeEmotions;
    private analyzeToxicity;
    private analyzeSubjectivity;
    private getSentimentWords;
    private getEmotionWords;
    transform(result: any): any;
    private generateRecommendation;
    private generateInsights;
}
