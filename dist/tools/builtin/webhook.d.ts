import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class WebhookTool extends BaseTool {
    getConfig(): ToolConfig;
    execute(params: Record<string, any>): Promise<any>;
    private sendWebhook;
    private preparePayload;
    private prepareHeaders;
    private sanitizeData;
    private sanitizeUrl;
    transform(result: any): any;
    private generateInsights;
    private generateRecommendations;
    validate(params: Record<string, any>): boolean;
}
