import { BaseTool } from '../base-tool';
import { logger } from '../../config/logger';
import * as _ from 'lodash';
export class DataAnalysisTool extends BaseTool {
    getConfig() {
        return {
            name: 'data_analysis',
            description: 'Analyze data patterns, performance metrics, and generate insights',
            parameters: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        description: 'Array of data points to analyze'
                    },
                    analysisType: {
                        type: 'string',
                        description: 'Type of analysis to perform',
                        enum: ['trend', 'correlation', 'distribution', 'performance', 'comparison'],
                        default: 'trend'
                    },
                    timeframe: {
                        type: 'string',
                        description: 'Time frame for analysis',
                        enum: ['hour', 'day', 'week', 'month', 'year'],
                        default: 'week'
                    },
                    metrics: {
                        type: 'array',
                        description: 'Specific metrics to analyze',
                        items: { type: 'string' }
                    }
                },
                required: ['data']
            },
            handler: 'DataAnalysisTool',
            enabled: true,
            rateLimited: {
                maxCalls: 100,
                timeWindow: 60
            }
        };
    }
    async execute(params) {
        const { data, analysisType = 'trend', timeframe = 'week', metrics = [] } = params;
        try {
            logger.info('Performing data analysis', {
                analysisType,
                dataPoints: data.length,
                timeframe
            });
            const analysis = await this.performAnalysis(data, analysisType, timeframe, metrics);
            return {
                analysisType,
                timeframe,
                dataPoints: data.length,
                results: analysis,
                insights: this.generateInsights(analysis, analysisType),
                recommendations: this.generateRecommendations(analysis, analysisType),
                timestamp: new Date().toISOString()
            };
        }
        catch (error) {
            logger.error('Data analysis failed', { error, analysisType });
            throw new Error(`Data analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async performAnalysis(data, type, timeframe, metrics) {
        switch (type) {
            case 'trend':
                return this.analyzeTrends(data, timeframe);
            case 'correlation':
                return this.analyzeCorrelations(data, metrics);
            case 'distribution':
                return this.analyzeDistribution(data, metrics);
            case 'performance':
                return this.analyzePerformance(data, timeframe);
            case 'comparison':
                return this.analyzeComparison(data, metrics);
            default:
                throw new Error(`Unknown analysis type: ${type}`);
        }
    }
    analyzeTrends(data, timeframe) {
        if (data.length === 0)
            return { trend: 'no_data' };
        const numericData = data.filter(d => typeof d.value === 'number').map(d => d.value);
        if (numericData.length < 2)
            return { trend: 'insufficient_data' };
        const trend = this.calculateTrend(numericData);
        const volatility = this.calculateVolatility(numericData);
        const growth = this.calculateGrowthRate(numericData);
        return {
            trend: trend > 0.1 ? 'increasing' : trend < -0.1 ? 'decreasing' : 'stable',
            trendCoefficient: trend,
            volatility,
            growthRate: growth,
            dataRange: {
                min: Math.min(...numericData),
                max: Math.max(...numericData),
                avg: numericData.reduce((a, b) => a + b, 0) / numericData.length
            },
            predictions: this.generatePredictions(numericData, timeframe)
        };
    }
    analyzeCorrelations(data, metrics) {
        const correlations = {};
        for (let i = 0; i < metrics.length; i++) {
            for (let j = i + 1; j < metrics.length; j++) {
                const metric1 = metrics[i];
                const metric2 = metrics[j];
                const values1 = data.map(d => d[metric1]).filter(v => typeof v === 'number');
                const values2 = data.map(d => d[metric2]).filter(v => typeof v === 'number');
                if (values1.length > 0 && values2.length > 0) {
                    correlations[`${metric1}_${metric2}`] = this.calculateCorrelation(values1, values2);
                }
            }
        }
        return { correlations, strongCorrelations: this.findStrongCorrelations(correlations) };
    }
    analyzeDistribution(data, metrics) {
        const distributions = {};
        for (const metric of metrics) {
            const values = data.map(d => d[metric]).filter(v => typeof v === 'number');
            if (values.length > 0) {
                distributions[metric] = {
                    mean: _.mean(values),
                    median: this.calculateMedian(values),
                    mode: this.calculateMode(values),
                    stdDev: this.calculateStandardDeviation(values),
                    quartiles: this.calculateQuartiles(values),
                    outliers: this.detectOutliers(values)
                };
            }
        }
        return distributions;
    }
    analyzePerformance(data, timeframe) {
        const performanceMetrics = ['engagement', 'reach', 'likes', 'shares', 'comments'];
        const performance = {};
        for (const metric of performanceMetrics) {
            const values = data.map(d => d[metric]).filter(v => typeof v === 'number');
            if (values.length > 0) {
                performance[metric] = {
                    current: values[values.length - 1],
                    average: _.mean(values),
                    trend: this.calculateTrend(values),
                    percentileRank: this.calculatePercentileRank(values, values[values.length - 1]),
                    improvement: this.calculateImprovement(values)
                };
            }
        }
        return { metrics: performance, overallScore: this.calculateOverallScore(performance) };
    }
    analyzeComparison(data, metrics) {
        const comparisons = {};
        for (const metric of metrics) {
            const values = data.map(d => d[metric]).filter(v => typeof v === 'number');
            if (values.length > 1) {
                const sorted = [...values].sort((a, b) => a - b);
                comparisons[metric] = {
                    best: sorted[sorted.length - 1],
                    worst: sorted[0],
                    improvement: ((sorted[sorted.length - 1] - sorted[0]) / sorted[0]) * 100,
                    consistency: 1 - (this.calculateStandardDeviation(values) / _.mean(values))
                };
            }
        }
        return comparisons;
    }
    // Statistical calculation methods
    calculateTrend(values) {
        if (values.length < 2)
            return 0;
        const n = values.length;
        const x = Array.from({ length: n }, (_, i) => i);
        const meanX = _.mean(x);
        const meanY = _.mean(values);
        const numerator = x.reduce((sum, xi, i) => sum + (xi - meanX) * (values[i] - meanY), 0);
        const denominator = x.reduce((sum, xi) => sum + Math.pow(xi - meanX, 2), 0);
        return denominator === 0 ? 0 : numerator / denominator;
    }
    calculateVolatility(values) {
        return this.calculateStandardDeviation(values) / _.mean(values);
    }
    calculateGrowthRate(values) {
        if (values.length < 2)
            return 0;
        return ((values[values.length - 1] - values[0]) / values[0]) * 100;
    }
    calculateCorrelation(x, y) {
        if (x.length !== y.length || x.length === 0)
            return 0;
        const meanX = _.mean(x);
        const meanY = _.mean(y);
        const numerator = x.reduce((sum, xi, i) => sum + (xi - meanX) * (y[i] - meanY), 0);
        const denomX = Math.sqrt(x.reduce((sum, xi) => sum + Math.pow(xi - meanX, 2), 0));
        const denomY = Math.sqrt(y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0));
        return denomX === 0 || denomY === 0 ? 0 : numerator / (denomX * denomY);
    }
    calculateMedian(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    calculateMode(values) {
        const frequency = {};
        values.forEach(v => frequency[v] = (frequency[v] || 0) + 1);
        return Number(Object.keys(frequency).reduce((a, b) => frequency[Number(a)] > frequency[Number(b)] ? a : b));
    }
    calculateStandardDeviation(values) {
        const mean = _.mean(values);
        const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }
    calculateQuartiles(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const n = sorted.length;
        return {
            q1: sorted[Math.floor(n * 0.25)],
            q2: this.calculateMedian(values),
            q3: sorted[Math.floor(n * 0.75)]
        };
    }
    detectOutliers(values) {
        const quartiles = this.calculateQuartiles(values);
        const iqr = quartiles.q3 - quartiles.q1;
        const lowerBound = quartiles.q1 - 1.5 * iqr;
        const upperBound = quartiles.q3 + 1.5 * iqr;
        return values.filter(v => v < lowerBound || v > upperBound);
    }
    calculatePercentileRank(values, target) {
        const sorted = [...values].sort((a, b) => a - b);
        const rank = sorted.filter(v => v <= target).length;
        return (rank / sorted.length) * 100;
    }
    calculateImprovement(values) {
        if (values.length < 2)
            return 0;
        const recent = values.slice(-Math.min(5, Math.floor(values.length / 2)));
        const older = values.slice(0, Math.min(5, Math.floor(values.length / 2)));
        return ((_.mean(recent) - _.mean(older)) / _.mean(older)) * 100;
    }
    calculateOverallScore(performance) {
        const scores = Object.values(performance).map((p) => p.percentileRank || 0);
        return scores.length > 0 ? _.mean(scores) : 0;
    }
    generatePredictions(values, timeframe) {
        const trend = this.calculateTrend(values);
        const lastValue = values[values.length - 1];
        const multipliers = {
            hour: 1, day: 24, week: 168, month: 720, year: 8760
        };
        const multiplier = multipliers[timeframe] || 1;
        return {
            nextPeriod: lastValue + (trend * multiplier),
            confidence: Math.max(0, Math.min(1, 1 - this.calculateVolatility(values))),
            range: {
                low: lastValue + (trend * multiplier * 0.8),
                high: lastValue + (trend * multiplier * 1.2)
            }
        };
    }
    findStrongCorrelations(correlations) {
        return Object.entries(correlations)
            .filter(([, value]) => Math.abs(value) > 0.7)
            .map(([key]) => key);
    }
    generateInsights(analysis, type) {
        const insights = [];
        if (type === 'trend' && analysis.trend) {
            if (analysis.trend === 'increasing') {
                insights.push('Positive trend detected - performance is improving over time');
            }
            else if (analysis.trend === 'decreasing') {
                insights.push('Declining trend detected - may need intervention');
            }
            else {
                insights.push('Performance is stable with minimal variation');
            }
            if (analysis.volatility > 0.5) {
                insights.push('High volatility detected - performance is inconsistent');
            }
        }
        if (type === 'performance' && analysis.overallScore) {
            if (analysis.overallScore > 75) {
                insights.push('Excellent overall performance across metrics');
            }
            else if (analysis.overallScore < 25) {
                insights.push('Performance below average - significant improvement opportunities');
            }
        }
        return insights;
    }
    generateRecommendations(analysis, type) {
        const recommendations = [];
        if (type === 'trend') {
            if (analysis.trend === 'decreasing') {
                recommendations.push('Consider adjusting strategy to reverse declining trend');
                recommendations.push('Analyze successful periods for replicable patterns');
            }
            else if (analysis.trend === 'increasing') {
                recommendations.push('Continue current strategy - trend is positive');
                recommendations.push('Look for opportunities to accelerate growth');
            }
            if (analysis.volatility > 0.3) {
                recommendations.push('Focus on consistency to reduce volatility');
            }
        }
        if (type === 'performance') {
            recommendations.push('Monitor key metrics regularly for early trend detection');
            recommendations.push('Set up alerts for significant performance changes');
        }
        return recommendations;
    }
}
