import { logger } from '../config/logger';
import * as fs from 'fs/promises';
import * as path from 'path';
export class ABTestingEngine {
    tests = new Map();
    testsPath;
    constructor(agentName) {
        this.testsPath = path.join('data', 'ab-tests', `${agentName}.json`);
        this.loadTests();
    }
    async createTest(name, hypothesis, variants) {
        const id = `test_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        const test = {
            id,
            name,
            hypothesis,
            startDate: new Date(),
            status: 'active',
            variants: variants.map(v => ({
                id: `var_${Date.now()}_${Math.random().toString(36).substring(7)}`,
                name: v.name,
                config: v.config,
                traffic: v.traffic,
                metrics: {
                    impressions: 0,
                    engagements: 0,
                    clicks: 0,
                    shares: 0,
                    comments: 0,
                    conversionRate: 0,
                    engagementRate: 0
                }
            }))
        };
        this.tests.set(id, test);
        await this.saveTests();
        logger.info('A/B test created', { id, name, variantCount: variants.length });
        return id;
    }
    selectVariant(testId) {
        const test = this.tests.get(testId);
        if (!test || test.status !== 'active')
            return null;
        const random = Math.random();
        let cumulativeTraffic = 0;
        for (const variant of test.variants) {
            cumulativeTraffic += variant.traffic;
            if (random <= cumulativeTraffic) {
                variant.metrics.impressions++;
                return variant;
            }
        }
        // Fallback to first variant
        test.variants[0].metrics.impressions++;
        return test.variants[0];
    }
    async recordPerformance(testId, variantId, performance) {
        const test = this.tests.get(testId);
        if (!test)
            return;
        const variant = test.variants.find(v => v.id === variantId);
        if (!variant)
            return;
        // Update metrics
        variant.metrics.engagements += performance.likes + performance.shares + performance.comments;
        variant.metrics.clicks += performance.clickThrough;
        variant.metrics.shares += performance.shares;
        variant.metrics.comments += performance.comments;
        // Calculate rates
        if (variant.metrics.impressions > 0) {
            variant.metrics.engagementRate = variant.metrics.engagements / variant.metrics.impressions;
            variant.metrics.conversionRate = variant.metrics.clicks / variant.metrics.impressions;
        }
        await this.saveTests();
        // Check if test should be concluded
        if (this.shouldConcludeTest(test)) {
            await this.concludeTest(testId);
        }
    }
    async concludeTest(testId) {
        const test = this.tests.get(testId);
        if (!test)
            return null;
        test.status = 'completed';
        test.endDate = new Date();
        // Calculate results
        const results = this.calculateResults(test);
        test.results = results;
        await this.saveTests();
        logger.info('A/B test concluded', {
            testId,
            winner: results.winner,
            confidence: results.confidence,
            improvement: results.improvement
        });
        return results;
    }
    getActiveTests() {
        return Array.from(this.tests.values()).filter(test => test.status === 'active');
    }
    getTestResults(testId) {
        const test = this.tests.get(testId);
        return test?.results || null;
    }
    async getAllTestResults() {
        return Array.from(this.tests.values()).filter(test => test.status === 'completed');
    }
    shouldConcludeTest(test) {
        // Minimum sample size
        const minSampleSize = 100;
        const totalImpressions = test.variants.reduce((sum, v) => sum + v.metrics.impressions, 0);
        if (totalImpressions < minSampleSize)
            return false;
        // Time limit (7 days)
        const maxDuration = 7 * 24 * 60 * 60 * 1000;
        const duration = Date.now() - test.startDate.getTime();
        if (duration > maxDuration)
            return true;
        // Statistical significance check
        const results = this.calculateResults(test);
        return results.significance && results.confidence > 0.95;
    }
    calculateResults(test) {
        if (test.variants.length < 2) {
            return {
                winner: test.variants[0]?.id || '',
                confidence: 0,
                improvement: 0,
                significance: false
            };
        }
        // Sort variants by engagement rate
        const sortedVariants = [...test.variants]
            .sort((a, b) => b.metrics.engagementRate - a.metrics.engagementRate);
        const winner = sortedVariants[0];
        const control = sortedVariants[1];
        // Calculate improvement
        const improvement = control.metrics.engagementRate > 0
            ? ((winner.metrics.engagementRate - control.metrics.engagementRate) / control.metrics.engagementRate) * 100
            : 0;
        // Simple statistical significance test (Z-test approximation)
        const confidence = this.calculateConfidence(winner, control);
        const significance = confidence > 0.95;
        return {
            winner: winner.id,
            confidence,
            improvement,
            significance
        };
    }
    calculateConfidence(variantA, variantB) {
        const { impressions: nA, engagements: xA } = variantA.metrics;
        const { impressions: nB, engagements: xB } = variantB.metrics;
        if (nA === 0 || nB === 0)
            return 0;
        const pA = xA / nA;
        const pB = xB / nB;
        const pPool = (xA + xB) / (nA + nB);
        const se = Math.sqrt(pPool * (1 - pPool) * (1 / nA + 1 / nB));
        const z = Math.abs(pA - pB) / se;
        // Convert Z-score to confidence (approximation)
        return Math.min(0.99, 1 - 2 * (1 - this.normalCDF(Math.abs(z))));
    }
    normalCDF(x) {
        // Approximation of the standard normal CDF
        const a1 = 0.254829592;
        const a2 = -0.284496736;
        const a3 = 1.421413741;
        const a4 = -1.453152027;
        const a5 = 1.061405429;
        const p = 0.3275911;
        const sign = x < 0 ? -1 : 1;
        x = Math.abs(x) / Math.sqrt(2);
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        return 0.5 * (1.0 + sign * y);
    }
    async loadTests() {
        try {
            await fs.mkdir(path.dirname(this.testsPath), { recursive: true });
            const data = await fs.readFile(this.testsPath, 'utf8');
            const parsed = JSON.parse(data);
            parsed.forEach((testData) => {
                testData.startDate = new Date(testData.startDate);
                if (testData.endDate)
                    testData.endDate = new Date(testData.endDate);
                this.tests.set(testData.id, testData);
            });
            logger.info(`Loaded ${this.tests.size} A/B tests`);
        }
        catch (error) {
            logger.debug('No existing A/B test file found, starting fresh');
        }
    }
    async saveTests() {
        try {
            const data = Array.from(this.tests.values());
            await fs.writeFile(this.testsPath, JSON.stringify(data, null, 2));
        }
        catch (error) {
            logger.error('Failed to save A/B tests', { error });
        }
    }
}
