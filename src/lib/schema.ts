/**
 * DATA MOAT SCHEMA
 * 
 * This is how we build our competitive advantage over time.
 * Every audit = data that improves future recommendations.
 */

export interface AuditInsight {
  id: string;
  timestamp: string;
  
  // User info (anonymized)
  role: string;
  industry: string;
  
  // What they do
  tasks: string[];
  tools: string[];
  timeWasters: string[];
  
  // AI Analysis
  readinessScore: number;
  readinessLevel: 'Low' | 'Medium' | 'High' | 'Expert';
  top3Automations: Automation[];
  quickWins: QuickWin[];
  
  // Insights for database (MOAT)
  commonPainPoint: string;
  commonTask: string;
  commonTool: string;
  industryTag: string;
  
  // Metadata
  version: string;
}

export interface Automation {
  rank: number;
  name: string;
  currentTimeWeekly: number;
  savedTimeWeekly: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tools: string[];
  implementationSteps: string[];
  impact: 'High' | 'Medium' | 'Low';
}

export interface QuickWin {
  name: string;
  timeToImplement: number;
  steps: string[];
}

// Aggregated insights for our dashboard
export interface AggregatedInsights {
  totalAudits: number;
  topPainPoints: { painPoint: string; count: number }[];
  topTasks: { task: string; count: number }[];
  topTools: { tool: string; count: number }[];
  topIndustries: { industry: string; count: number }[];
  averageReadinessScore: number;
  mostCommonAutomation: string;
  
  // Vertical-specific insights
  verticals: {
    name: string;
    count: number;
    topPainPoint: string;
    topAutomation: string;
  }[];
}

// Database table for Supabase/Postgres
export const INSIGHTS_TABLE = `
CREATE TABLE IF NOT EXISTS audit_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Anonymized user context
  role VARCHAR(100),
  industry VARCHAR(100),
  
  -- User input (stored for analysis)
  tasks JSONB,
  tools JSONB,
  time_wasters JSONB,
  
  -- AI output
  readiness_score INTEGER,
  readiness_level VARCHAR(20),
  top_automations JSONB,
  quick_wins JSONB,
  
  -- MOAT DATA - anonymized for aggregation
  common_pain_point VARCHAR(200),
  common_task VARCHAR(200),
  common_tool VARCHAR(100),
  industry_tag VARCHAR(100),
  
  -- Metadata
  version VARCHAR(10) DEFAULT '1.0'
);
`;

// Indexes for fast queries
export const INSIGHTS_INDEXES = `
CREATE INDEX IF NOT EXISTS idx_industry ON audit_insights(industry_tag);
CREATE INDEX IF NOT EXISTS idx_pain_point ON audit_insights(common_pain_point);
CREATE INDEX IF NOT EXISTS idx_role ON audit_insights(role);
`;

// Aggregation queries for dashboard
export const GET_AGGREGATED_INSIGHTS = `
SELECT 
  COUNT(*) as total_audits,
  AVG(readiness_score) as avg_readiness_score,
  
  -- Most common pain points
  (SELECT common_pain_point FROM audit_insights GROUP BY common_pain_point ORDER BY COUNT(*) DESC LIMIT 1) as top_pain_point,
  
  -- Most common tasks
  (SELECT common_task FROM audit_insights GROUP BY common_task ORDER BY COUNT(*) DESC LIMIT 1) as top_task,
  
  -- Industry breakdown
  industry_tag,
  COUNT(*) as industry_count
  
FROM audit_insights
GROUP BY industry_tag
ORDER BY industry_count DESC;
`;
