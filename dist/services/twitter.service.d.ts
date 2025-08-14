import type { PlatformConfig } from '../types/agent.types';
export declare class TwitterService {
    private scraper;
    private config;
    constructor(config: PlatformConfig);
    initialize(): Promise<void>;
    sendTweet(content: string): Promise<void>;
}
