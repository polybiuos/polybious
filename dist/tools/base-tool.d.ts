import type { ToolConfig, ToolHandler } from '../types/agent.types';
export declare abstract class BaseTool implements ToolHandler {
    abstract getConfig(): ToolConfig;
    abstract execute(params: Record<string, any>): Promise<any>;
    validate?(params: Record<string, any>): boolean;
    transform?(result: any): any;
    protected validateRequired(params: Record<string, any>, required: string[]): boolean;
    protected sanitizeParams(params: Record<string, any>): Record<string, any>;
}
