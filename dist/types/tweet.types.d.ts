export interface TweetRecord {
    id: string;
    content: string;
    timestamp: string;
    metadata: {
        generationAttempts: number;
        generationTime: number;
        characterCount: number;
        nextScheduledTweet: string;
    };
}
export interface SystemStatus {
    isOnline: boolean;
    startTime: string;
    lastTweet: string;
    tweetsPosted: number;
    nextScheduledTweet: string;
}
export interface StatusResponse {
    status: SystemStatus;
    recentTweets: TweetRecord[];
}
