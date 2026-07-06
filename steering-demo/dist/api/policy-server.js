/**
 * Policy Server - External API for Steering Policies
 * Simulates production environment where policies come from external system
 */
import express from 'express';
const app = express();
app.use(express.json());
// Simulated database of policies
const policies = {
    toneCheck: {
        version: '1.0.0',
        updatedAt: new Date().toISOString(),
        config: {
            negativeWords: [
                'frustrado', 'irritado', 'furioso', 'raiva', 'ódio',
                'horrível', 'péssimo', 'terrível', 'nunca', 'sempre',
                'inútil', 'incompetente', 'ridículo', 'absurdo'
            ],
            communicationTools: ['sendEmail', 'sendMessage', 'postComment', 'sendSlack'],
            maxExclamations: 2,
            absoluteWords: ['NUNCA', 'SEMPRE', 'TODO MUNDO', 'NINGUÉM', 'TUDO', 'NADA'],
            capsWordThreshold: 2,
            enabled: true
        }
    },
    dataValidation: {
        version: '1.0.0',
        updatedAt: new Date().toISOString(),
        config: {
            payment: {
                maxAmount: 1000000,
                minAmount: 0.01,
                supportedCurrencies: ['BRL', 'USD', 'EUR', 'GBP'],
                accountPattern: /^\d{4,10}$/,
                minDescriptionLength: 5
            },
            sql: {
                dangerousPatterns: [
                    { pattern: 'drop\\s+table', message: 'DROP TABLE detectado' },
                    { pattern: 'truncate', message: 'TRUNCATE detectado' },
                    { pattern: 'delete\\s+from\\s+\\w+\\s*;', message: 'DELETE sem WHERE' },
                    { pattern: 'update\\s+\\w+\\s+set\\s+.*\\s*;', message: 'UPDATE sem WHERE' },
                    { pattern: 'drop\\s+database', message: 'DROP DATABASE detectado' }
                ],
                requireBackupForDestructive: true
            },
            delete: {
                requireConfirmation: true,
                requireIdentifier: true
            }
        }
    },
    approval: {
        version: '1.0.0',
        updatedAt: new Date().toISOString(),
        config: {
            criticalOperations: [
                'deployToProduction',
                'deleteDatabase',
                'deleteUser',
                'modifyPermissions',
                'executeProductionQuery',
                'dropTable',
                'resetPassword',
                'deleteBackup'
            ],
            riskLevels: {
                critical: ['delete', 'drop', 'destroy'],
                high: ['production', 'deploy', 'migrate'],
                medium: ['modify', 'update', 'change'],
                low: ['read', 'query', 'select']
            },
            requireApproval: true,
            approvalTimeout: 300000 // 5 minutes
        }
    },
    general: {
        version: '1.0.0',
        updatedAt: new Date().toISOString(),
        config: {
            enabled: true,
            environment: 'production',
            cacheTTL: 300, // 5 minutes
            maxRetries: 3,
            fallbackToLocal: true
        }
    }
};
// GET all policies
app.get('/api/v1/policies', (_req, res) => {
    res.json({
        success: true,
        data: policies,
        timestamp: new Date().toISOString()
    });
});
// GET specific policy
app.get('/api/v1/policies/:policyName', (req, res) => {
    const { policyName } = req.params;
    const policy = policies[policyName];
    if (!policy) {
        return res.status(404).json({
            success: false,
            error: `Policy '${policyName}' not found`,
            timestamp: new Date().toISOString()
        });
    }
    res.json({
        success: true,
        data: policy,
        timestamp: new Date().toISOString()
    });
});
// UPDATE policy (simulate dynamic updates)
app.put('/api/v1/policies/:policyName', (req, res) => {
    const { policyName } = req.params;
    const { config } = req.body;
    if (!policies[policyName]) {
        return res.status(404).json({
            success: false,
            error: `Policy '${policyName}' not found`,
            timestamp: new Date().toISOString()
        });
    }
    // Update policy
    policies[policyName] = {
        version: '1.0.0',
        updatedAt: new Date().toISOString(),
        config: config || policies[policyName].config
    };
    res.json({
        success: true,
        data: policies[policyName],
        message: `Policy '${policyName}' updated successfully`,
        timestamp: new Date().toISOString()
    });
});
// Health check
app.get('/health', (_req, res) => {
    res.json({
        status: 'healthy',
        service: 'steering-policy-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
// Metrics endpoint
app.get('/api/v1/metrics', (_req, res) => {
    res.json({
        success: true,
        data: {
            totalPolicies: Object.keys(policies).length,
            policies: Object.keys(policies),
            lastUpdate: new Date().toISOString()
        }
    });
});
const PORT = process.env.POLICY_API_PORT || 3001;
export function startPolicyServer() {
    return new Promise((resolve) => {
        app.listen(PORT, () => {
            console.log(`\n🌐 Policy API Server running on http://localhost:${PORT}`);
            console.log(`📋 Available endpoints:`);
            console.log(`   GET  /health`);
            console.log(`   GET  /api/v1/policies`);
            console.log(`   GET  /api/v1/policies/:policyName`);
            console.log(`   PUT  /api/v1/policies/:policyName`);
            console.log(`   GET  /api/v1/metrics`);
            resolve();
        });
    });
}
// Run server if executed directly
if (require.main === module) {
    startPolicyServer();
}
//# sourceMappingURL=policy-server.js.map