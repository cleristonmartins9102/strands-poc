/**
 * PolicyLoader - Fetches policies from external API with caching and fallback
 */
export interface PolicyResponse<T = any> {
    success: boolean;
    data: {
        version: string;
        updatedAt: string;
        config: T;
    };
    timestamp: string;
}
export interface CacheEntry<T> {
    data: T;
    expiresAt: number;
}
export declare class PolicyLoader {
    private cache;
    private apiBaseUrl;
    private cacheTTL;
    private maxRetries;
    private fallbackEnabled;
    constructor(config?: {
        apiBaseUrl?: string;
        cacheTTL?: number;
        maxRetries?: number;
        fallbackEnabled?: boolean;
    });
    loadPolicy<T>(policyName: string, fallbackConfig?: T): Promise<T>;
    private fetchPolicyWithRetry;
    private fetchPolicy;
    private getFromCache;
    private setCache;
    clearCache(policyName?: string): void;
    getCacheStats(): {
        size: number;
        entries: string[];
    };
    private sleep;
    healthCheck(): Promise<boolean>;
}
export declare function getPolicyLoader(config?: ConstructorParameters<typeof PolicyLoader>[0]): PolicyLoader;
export declare function resetPolicyLoader(): void;
//# sourceMappingURL=PolicyLoader.d.ts.map