import express from 'express';
import cors from 'cors';
import { HistoryService } from '../services/history.service';
import { logger } from '../config/logger';
export class APIServer {
    app;
    historyService;
    config;
    server;
    constructor(historyService, config) {
        this.app = express();
        this.app.use(cors());
        this.app.set('trust proxy', true);
        this.historyService = historyService;
        this.config = config;
        this.setupRoutes();
    }
    setupRoutes() {
        this.app.get('/api/status', async (req, res) => {
            try {
                const status = this.historyService.getSystemStatus();
                const recentTweets = await this.historyService.getHistory();
                res.json({
                    agent: {
                        name: this.config.name,
                        personality: this.config.personality.name,
                        platforms: this.config.platforms.filter(p => p.enabled).map(p => p.type),
                        schedulingEnabled: this.config.scheduling.enabled
                    },
                    status,
                    recentTweets
                });
            }
            catch (error) {
                logger.error('Failed to serve status request', { error });
                res.status(500).json({ error: 'Internal server error' });
            }
        });
        this.app.get('/api/config', (req, res) => {
            try {
                const sanitizedConfig = {
                    name: this.config.name,
                    personality: {
                        name: this.config.personality.name,
                        communicationStyle: this.config.personality.communicationStyle
                    },
                    platforms: this.config.platforms.map(p => ({
                        type: p.type,
                        enabled: p.enabled
                    })),
                    scheduling: this.config.scheduling,
                    monitoring: this.config.monitoring
                };
                res.json(sanitizedConfig);
            }
            catch (error) {
                logger.error('Failed to serve config request', { error });
                res.status(500).json({ error: 'Internal server error' });
            }
        });
    }
    start() {
        this.server = this.app.listen(this.config.monitoring.apiPort, () => {
            logger.info(`API server listening on port ${this.config.monitoring.apiPort}`);
        });
    }
    stop() {
        if (this.server) {
            this.server.close(() => {
                logger.info('API server stopped');
            });
        }
    }
}
