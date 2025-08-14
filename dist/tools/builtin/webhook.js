import { BaseTool } from '../base-tool';
import { logger } from '../../config/logger';
import axios from 'axios';
export class WebhookTool extends BaseTool {
    getConfig() {
        return {
            name: 'webhook',
            description: 'Send data to external webhooks and integrate with third-party services',
            parameters: {
                type: 'object',
                properties: {
                    url: {
                        type: 'string',
                        description: 'Webhook URL to send data to',
                        format: 'uri'
                    },
                    method: {
                        type: 'string',
                        description: 'HTTP method to use',
                        enum: ['GET', 'POST', 'PUT', 'PATCH'],
                        default: 'POST'
                    },
                    data: {
                        type: 'object',
                        description: 'Data payload to send'
                    },
                    headers: {
                        type: 'object',
                        description: 'Additional headers to include'
                    },
                    event: {
                        type: 'string',
                        description: 'Event type being sent',
                        enum: ['content_posted', 'engagement_received', 'trend_detected', 'analysis_complete'],
                        default: 'content_posted'
                    }
                },
                required: ['url', 'data']
            },
            handler: 'WebhookTool',
            enabled: true,
            rateLimited: {
                maxCalls: 100,
                timeWindow: 60
            }
        };
    }
    async execute(params) {
        const { url, method = 'POST', data, headers = {}, event = 'content_posted' } = params;
        try {
            logger.info('Sending webhook', { url: this.sanitizeUrl(url), method, event });
            const payload = this.preparePayload(data, event);
            const requestHeaders = this.prepareHeaders(headers, event);
            const response = await this.sendWebhook(url, method, payload, requestHeaders);
            return {
                url: this.sanitizeUrl(url),
                method,
                event,
                status: response.status,
                statusText: response.statusText,
                success: response.status >= 200 && response.status < 300,
                responseData: response.data,
                timestamp: new Date().toISOString(),
                latency: response.latency
            };
        }
        catch (error) {
            logger.error('Webhook failed', { error, url: this.sanitizeUrl(url) });
            throw new Error(`Webhook failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async sendWebhook(url, method, data, headers) {
        const startTime = Date.now();
        try {
            const response = await axios({
                method: method.toLowerCase(),
                url,
                data,
                headers,
                timeout: 10000, // 10 second timeout
                validateStatus: (status) => status < 500 // Don't throw on client errors
            });
            return {
                ...response,
                latency: Date.now() - startTime
            };
        }
        catch (error) {
            if (axios.isAxiosError(error)) {
                return {
                    status: error.response?.status || 0,
                    statusText: error.response?.statusText || 'Network Error',
                    data: error.response?.data || null,
                    latency: Date.now() - startTime
                };
            }
            throw error;
        }
    }
    preparePayload(data, event) {
        return {
            event,
            timestamp: new Date().toISOString(),
            source: 'polybious-agent',
            version: '1.0.0',
            data: this.sanitizeData(data)
        };
    }
    prepareHeaders(customHeaders, event) {
        return {
            'Content-Type': 'application/json',
            'User-Agent': 'Polybious-Agent/1.0.0',
            'X-Event-Type': event,
            'X-Timestamp': new Date().toISOString(),
            ...customHeaders
        };
    }
    sanitizeData(data) {
        // Remove sensitive information
        const sensitiveKeys = ['password', 'token', 'key', 'secret', 'auth', 'credential'];
        if (typeof data === 'object' && data !== null) {
            const sanitized = Array.isArray(data) ? [] : {};
            for (const [key, value] of Object.entries(data)) {
                const lowerKey = key.toLowerCase();
                const isSensitive = sensitiveKeys.some(sensitiveKey => lowerKey.includes(sensitiveKey));
                if (isSensitive) {
                    sanitized[key] = '[REDACTED]';
                }
                else if (typeof value === 'object') {
                    sanitized[key] = this.sanitizeData(value);
                }
                else {
                    sanitized[key] = value;
                }
            }
            return sanitized;
        }
        return data;
    }
    sanitizeUrl(url) {
        try {
            const urlObj = new URL(url);
            // Remove any auth info from URL for logging
            return `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`;
        }
        catch {
            return '[INVALID_URL]';
        }
    }
    transform(result) {
        return {
            ...result,
            insights: this.generateInsights(result),
            recommendations: this.generateRecommendations(result)
        };
    }
    generateInsights(result) {
        const insights = [];
        if (result.success) {
            insights.push('Webhook delivered successfully');
            if (result.latency < 1000) {
                insights.push('Fast response time - good webhook performance');
            }
            else if (result.latency > 5000) {
                insights.push('Slow response time - webhook endpoint may be overloaded');
            }
        }
        else {
            insights.push('Webhook delivery failed');
            if (result.status >= 400 && result.status < 500) {
                insights.push('Client error - check webhook configuration');
            }
            else if (result.status >= 500) {
                insights.push('Server error - webhook endpoint may be down');
            }
        }
        return insights;
    }
    generateRecommendations(result) {
        const recommendations = [];
        if (!result.success) {
            recommendations.push('Implement retry logic for failed webhook deliveries');
            recommendations.push('Set up monitoring for webhook endpoint health');
            if (result.status === 404) {
                recommendations.push('Verify webhook URL is correct and endpoint exists');
            }
            else if (result.status === 401 || result.status === 403) {
                recommendations.push('Check authentication credentials and permissions');
            }
            else if (result.status >= 500) {
                recommendations.push('Contact webhook provider about server issues');
            }
        }
        else {
            recommendations.push('Consider implementing webhook signature verification for security');
            recommendations.push('Monitor webhook delivery rates and performance over time');
        }
        if (result.latency > 3000) {
            recommendations.push('Consider implementing async webhook processing');
        }
        return recommendations;
    }
    validate(params) {
        if (!this.validateRequired(params, ['url', 'data'])) {
            return false;
        }
        // Validate URL format
        try {
            new URL(params.url);
        }
        catch {
            return false;
        }
        // Validate method
        if (params.method && !['GET', 'POST', 'PUT', 'PATCH'].includes(params.method)) {
            return false;
        }
        return true;
    }
}
