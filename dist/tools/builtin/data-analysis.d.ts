import { BaseTool } from '../base-tool';
import type { ToolConfig } from '../../types/agent.types';
export declare class DataAnalysisTool extends BaseTool {
    getConfig(): ToolConfig;
    execute(params: Record<string, any>): Promise<any>;
    private performAnalysis;
    private analyzeTrends;
    private analyzeCorrelations;
    private analyzeDistribution;
    private analyzePerformance;
    private analyzeComparison;
    private calculateTrend;
    private calculateVolatility;
    private calculateGrowthRate;
    private calculateCorrelation;
    private calculateMedian;
    private calculateMode;
    private calculateStandardDeviation;
    private calculateQuartiles;
    private detectOutliers;
    private calculatePercentileRank;
    private calculateImprovement;
    private calculateOverallScore;
    private generatePredictions;
    private findStrongCorrelations;
    private generateInsights;
    private generateRecommendations;
}
