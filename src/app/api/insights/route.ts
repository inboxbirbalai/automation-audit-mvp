import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { join } from 'path';

// For MVP: Local JSON storage
// Later: Supabase (PostgreSQL)
const DATA_FILE = join(process.cwd(), 'data', 'insights.json');

interface InsightRecord {
  id: string;
  timestamp: string;
  input: {
    role: string;
    industry: string;
    tasks: string[];
    tools: string[];
    timeWasters: string[];
  };
  result: {
    readinessScore: number;
    readinessLevel: string;
    top3Automations: { name: string; impact: string }[];
    insightsForDatabase: {
      commonPainPoint: string;
      commonTask: string;
      commonTool: string;
      industryTag: string;
    };
  };
}

async function ensureDataDir() {
  try {
    await mkdir(join(process.cwd(), 'data'), { recursive: true });
  } catch {}
}

async function readInsights(): Promise<InsightRecord[]> {
  try {
    const data = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeInsights(insights: InsightRecord[]) {
  await ensureDataDir();
  await writeFile(DATA_FILE, JSON.stringify(insights, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const { input, result } = await request.json();

    const insight: InsightRecord = {
      id: `insight_${Date.now()}`,
      timestamp: new Date().toISOString(),
      input,
      result,
    };

    // Read existing, add new, write back
    const insights = await readInsights();
    insights.push(insight);
    await writeInsights(insights);

    return NextResponse.json({ 
      success: true, 
      totalInsights: insights.length 
    });
  } catch (error) {
    console.error('Insight storage error:', error);
    return NextResponse.json(
      { error: 'Failed to store insight' },
      { status: 500 }
    );
  }
}

// GET: Return aggregated insights (for our dashboard)
export async function GET() {
  try {
    const insights = await readInsights();
    
    if (insights.length === 0) {
      return NextResponse.json({
        totalAudits: 0,
        message: 'No insights yet'
      });
    }

    // Aggregate data for our moat
    const painPoints: Record<string, number> = {};
    const tasks: Record<string, number> = {};
    const tools: Record<string, number> = {};
    const industries: Record<string, number> = {};
    let totalScore = 0;

    insights.forEach(insight => {
      const db = insight.result.insightsForDatabase;
      
      if (db.commonPainPoint) {
        painPoints[db.commonPainPoint] = (painPoints[db.commonPainPoint] || 0) + 1;
      }
      if (db.commonTask) {
        tasks[db.commonTask] = (tasks[db.commonTask] || 0) + 1;
      }
      if (db.commonTool) {
        tools[db.commonTool] = (tools[db.commonTool] || 0) + 1;
      }
      if (insight.input.industry) {
        industries[insight.input.industry] = (industries[insight.input.industry] || 0) + 1;
      }
      
      totalScore += insight.result.readinessScore;
    });

    const sorted = (obj: Record<string, number>) => 
      Object.entries(obj)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([key, value]) => ({ key, value }));

    return NextResponse.json({
      totalAudits: insights.length,
      averageReadinessScore: Math.round(totalScore / insights.length),
      topPainPoints: sorted(painPoints),
      topTasks: sorted(tasks),
      topTools: sorted(tools),
      topIndustries: sorted(industries),
    });
  } catch (error) {
    console.error('Get insights error:', error);
    return NextResponse.json(
      { error: 'Failed to get insights' },
      { status: 500 }
    );
  }
}
