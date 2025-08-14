import type { AgentConfig } from '../types/agent.types';
export declare class ConfigLoader {
    static loadFromFile(filePath: string): AgentConfig;
    static loadFromEnv(): AgentConfig;
    private static getDefaultPersonality;
    private static getDefaultTools;
}
