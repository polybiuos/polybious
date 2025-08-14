import type { SystemStatus, TweetRecord } from '../types/tweet.types';
export declare class HistoryService {
    private readonly historyPath;
    private startTime;
    private tweetsPosted;
    private lastTweetTime?;
    private nextScheduledTweet?;
    constructor();
    private initializeHistoryFile;
    recordTweet(record: TweetRecord): Promise<void>;
    getHistory(limit?: number): Promise<TweetRecord[]>;
    getSystemStatus(): SystemStatus;
    getLastPostTime(): Date | null;
    getTotalPosts(): number;
}
