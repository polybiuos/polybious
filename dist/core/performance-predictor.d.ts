import type { ContentPerformance, PersonalityConfig } from '../types/agent.types';
import { MemorySystem } from './memory';
export declare class PerformancePredictor {
    private memory;
    private model;
    private personality;
    constructor(memory: MemorySystem, personality: PersonalityConfig);
    predictEngagement(content: string): Promise<{
        score: number;
        confidence: number;
        factors: {
            [key: string]: number;
        };
        recommendations: string[];
    }>;
    trainModel(contentHistory: Array<{
        content: string;
        performance: ContentPerformance;
    }>): Promise<void>;
    getOptimizationSuggestions(content: string): Promise<{
        currentScore: number;
        optimizedVersions: Array<{
            content: string;
            score: number;
            changes: string[];
        }>;
    }>;
    private extractFeatures;
    private calculateScore;
    private normalizePerformance;
    private calculateSentiment;
    private calculateReadability;
    private countSyllables;
    private generateRecommendations;
}
