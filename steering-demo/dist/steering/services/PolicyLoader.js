/**
 * PolicyLoader - Fetches policies from external API with caching and fallback
 */
export class PolicyLoader {
    cache = new Map();
    apiBaseUrl;
    cacheTTL;
    maxRetries;
    fallbackEnabled;
    constructor(config) {
        this.apiBaseUrl = config?.apiBaseUrl || process.env.POLICY_API_URL || 'http://localhost:3001';
        this.cacheTTL = config?.cacheTTL || 300000; // 5 minutes
        this.maxRetries = config?.maxRetries || 3;
        this.fallbackEnabled = config?.fallbackEnabled ?? true;
    }
    async loadPolicy(policyName, fallbackConfig) {
        // Check cache first
        const cached = this.getFromCache(policyName);
        if (cached) {
            return cached;
        }
        // Fetch from API
        try {
            const config = await this.fetchPolicyWithRetry(policyName);
            this.setCache(policyName, config);
            return config;
        }
        catch (error) {
            console.warn(`⚠️  Failed to load policy '${policyName}' from API:`, error.message);
            // Try to use stale cache
            const staleCache = this.cache.get(policyName);
            if (staleCache) {
                console.log(`✓ Using stale cache for policy '${policyName}'`);
                return staleCache.data;
            }
            // Fallback to local config
            if (this.fallbackEnabled && fallbackConfig) {
                console.log(`✓ Using fallback config for policy '${policyName}'`);
                return fallbackConfig;
            }
            throw new Error(`Failed to load policy '${policyName}' and no fallback available`);
        }
    }
    async fetchPolicyWithRetry(policyName) {
        let lastError = null;
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                return await this.fetchPolicy(policyName);
            }
            catch (error) {
                lastError = error;
                if (attempt < this.maxRetries) {
                    const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
                    console.log(`Retry ${attempt}/${this.maxRetries} in ${delay}ms...`);
                    await this.sleep(delay);
                }
            }
        }
        throw lastError || new Error('Failed to fetch policy');
    }
    async fetchPolicy(policyName) {
        const url = `${this.apiBaseUrl}/api/v1/policies/${policyName}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
        const result = await response.json();
        if (!result.success) {
            throw new Error('API returned unsuccessful response');
        }
        return result.data.config;
    }
    getFromCache(key) {
        const entry = this.cache.get(key);
        if (!entry) {
            return null;
        }
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }
        return entry.data;
    }
    setCache(key, data) {
        this.cache.set(key, {
            data,
            expiresAt: Date.now() + this.cacheTTL
        });
    }
    clearCache(policyName) {
        if (policyName) {
            this.cache.delete(policyName);
        }
        else {
            this.cache.clear();
        }
    }
    getCacheStats() {
        return {
            size: this.cache.size,
            entries: Array.from(this.cache.keys())
        };
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    async healthCheck() {
        try {
            const url = `${this.apiBaseUrl}/health`;
            const response = await fetch(url);
            return response.ok;
        }
        catch {
            return false;
        }
    }
}
// Singleton instance
let policyLoaderInstance = null;
export function getPolicyLoader(config) {
    if (!policyLoaderInstance) {
        policyLoaderInstance = new PolicyLoader(config);
    }
    return policyLoaderInstance;
}
export function resetPolicyLoader() {
    policyLoaderInstance = null;
}
//# sourceMappingURL=PolicyLoader.js.map