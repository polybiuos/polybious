import { TweetScheduler } from '../schedulers/tweet.scheduler';
import { HistoryService } from '../services/history.service';
import { APIServer } from '../api/server';
import { logger } from '../config/logger';
import { handleGlobalErrors } from '../utils/error-handler';
export class PolybiousAgent {
    config;
    scheduler;
    historyService;
    apiServer;
    startTime = null;
    errors = [];
    constructor(config) {
        this.config = config;
        this.historyService = new HistoryService();
        this.scheduler = new TweetScheduler(this.historyService, config);
        this.apiServer = new APIServer(this.historyService, config);
    }
    async start() {
        try {
            handleGlobalErrors();
            logger.info(`Starting ${this.config.name}...`);
            this.startTime = new Date();
            // Start scheduler if enabled
            if (this.config.scheduling.enabled) {
                await this.scheduler.start();
            }
            // Start API server if monitoring is enabled
            if (this.config.monitoring.enableMetrics) {
                this.apiServer.start();
            }
            // Setup graceful shutdown handlers
            this.setupShutdownHandlers();
            logger.info(`${this.config.name} started successfully`, {
                schedulingEnabled: this.config.scheduling.enabled,
                monitoringEnabled: this.config.monitoring.enableMetrics,
                personality: this.config.personality.name,
                platforms: this.config.platforms.filter(p => p.enabled).map(p => p.type)
            });
        }
        catch (error) {
            this.recordError(error);
            logger.error(`Failed to start ${this.config.name}`, { error });
            throw error;
        }
    }
    async stop() {
        try {
            logger.info(`Stopping ${this.config.name}...`);
            if (this.scheduler) {
                await this.scheduler.stop();
            }
            if (this.apiServer) {
                this.apiServer.stop();
            }
            logger.info(`${this.config.name} stopped successfully`);
        }
        catch (error) {
            this.recordError(error);
            logger.error(`Error during shutdown of ${this.config.name}`, { error });
        }
    }
    getStatus() {
        const uptime = this.startTime ? Date.now() - this.startTime.getTime() : 0;
        return {
            name: this.config.name,
            status: this.startTime ? 'running' : 'stopped',
            lastPost: this.historyService.getLastPostTime(),
            nextPost: this.scheduler.getNextScheduledTime(),
            totalPosts: this.historyService.getTotalPosts(),
            uptime,
            errors: this.errors.slice(-10), // Last 10 errors
            performance: {
                engagement: { likes: 0, shares: 0, comments: 0, reach: 0, impressions: 0 },
                content: { avgResponseTime: 0, contentQualityScore: 0.8, sentimentScore: 0.5, toxicityScore: 0.1 },
                system: { memoryUsage: 0, cpuUsage: 0, apiLatency: 0, errorRate: 0 }
            },
            learning: {
                totalInteractions: 0,
                learningProgress: 0.1,
                adaptationScore: 0.5,
                memoryUtilization: 0.2,
                recentInsights: []
            },
            capabilities: ['sentiment_analysis', 'content_enhancement']
        };
    }
    getConfig() {
        return { ...this.config };
    }
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        logger.info(`Configuration updated for ${this.config.name}`, {
            updatedFields: Object.keys(newConfig)
        });
    }
    recordError(error, context) {
        const agentError = {
            timestamp: new Date(),
            message: error.message,
            stack: error.stack,
            context,
            severity: 'high',
            resolved: false
        };
        this.errors.push(agentError);
        // Keep only last 50 errors
        if (this.errors.length > 50) {
            this.errors = this.errors.slice(-50);
        }
    }
    setupShutdownHandlers() {
        const shutdown = async (signal) => {
            logger.info(`Received ${signal} signal`);
            await this.stop();
            process.exit(0);
        };
        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
}
