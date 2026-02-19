import { generateAuditId } from '@/lib/prompt';

interface AuditInput {
  role: string;
  industry: string;
  tasks: string[];
  tools: string[];
  timeWasters: string[];
}

interface AuditResult {
  auditId: string;
  timestamp: string;
  readinessScore: number;
  readinessLevel: 'Low' | 'Medium' | 'High' | 'Expert';
  top3Automations: {
    rank: number;
    name: string;
    currentTimeWeekly: number;
    savedTimeWeekly: number;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    tools: string[];
    implementationSteps: string[];
    impact: 'High' | 'Medium' | 'Low';
  }[];
  quickWins: {
    name: string;
    timeToImplement: number;
    steps: string[];
  }[];
  insightsForDatabase: {
    commonPainPoint: string;
    commonTask: string;
    commonTool: string;
    industryTag: string;
  };
}

export default function Home() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    
    const input: AuditInput = {
      role: formData.get('role') as string,
      industry: formData.get('industry') as string,
      tasks: (formData.get('tasks') as string).split(',').map(t => t.trim()).filter(Boolean),
      tools: (formData.get('tools') as string).split(',').map(t => t.trim()).filter(Boolean),
      timeWasters: (formData.get('timeWasters') as string).split(',').map(t => t.trim()).filter(Boolean),
    };

    // Call our audit API
    const response = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const result: AuditResult = await response.json();
    
    // Store insight for our moat (background)
    fetch('/api/insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, result }),
    });

    // Display results
    displayResults(result);
  };

  const displayResults = (result: AuditResult) => {
    const container = document.getElementById('results');
    if (!container) return;

    container.innerHTML = `
      <div class="results-section">
        <div class="score-card">
          <div class="score-number">${result.readinessScore}</div>
          <div class="score-label">Automation Readiness Score</div>
          <div class="score-level">${result.readinessLevel}</div>
        </div>
        
        <h3>🎯 Your Top 3 Automations</h3>
        ${result.top3Automations.map(auto => `
          <div class="automation-card ${auto.impact.toLowerCase()}">
            <div class="auto-header">
              <span class="rank">#${auto.rank}</span>
              <span class="impact ${auto.impact.toLowerCase()}">${auto.impact} Impact</span>
              <span class="difficulty">${auto.difficulty}</span>
            </div>
            <h4>${auto.name}</h4>
            <p>Currently: ${auto.currentTimeWeekly}hrs/week → Saves: ${auto.savedTimeWeekly}hrs/week</p>
            <div class="tools">Tools: ${auto.tools.join(', ')}</div>
            <div class="steps">
              <strong>How:</strong>
              <ol>${auto.implementationSteps.map(s => `<li>${s}</li>`).join('')}</ol>
            </div>
          </div>
        `).join('')}
        
        ${result.quickWins.length > 0 ? `
          <h3>⚡ Quick Wins (Do Today)</h3>
          ${result.quickWins.map(qw => `
            <div class="quick-win">
              <strong>${qw.name}</strong> (${qw.timeToImplement} min)
              <ol>${qw.steps.map(s => `<li>${s}</li>`).join('')}</ol>
            </div>
          `).join('')}
        ` : ''}
        
        <div class="cta">
          <p>Want deeper help? <a href="/zapier-connect">Connect Zapier → I'll build these for you</a></p>
        </div>
      </div>
    `;
  };

  return (
    <main className="container">
      <header>
        <h1>🧠 What Should I Automate?</h1>
        <p className="tagline">Tell us what you do. We'll tell you what to automate.</p>
      </header>

      <form onSubmit={handleSubmit} className="audit-form">
        <div className="form-group">
          <label htmlFor="role">What do you do?</label>
          <input 
            type="text" 
            id="role" 
            name="role" 
            placeholder="e.g., Freelance writer, Solo consultant, Agency of one"
            required 
          />
        </div>

        <div className="form-group">
          <label htmlFor="industry">Industry/Niche</label>
          <input 
            type="text" 
            id="industry" 
            name="industry" 
            placeholder="e.g., SaaS, E-commerce, Content marketing"
          />
        </div>

        <div className="form-group">
          <label htmlFor="tasks">What are your main daily tasks? (comma-separated)</label>
          <textarea 
            id="tasks" 
            name="tasks" 
            placeholder="e.g., Writing content, Replying to emails, Invoicing clients, Scheduling calls"
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="tools">What tools do you currently use? (comma-separated)</label>
          <input 
            type="text" 
            id="tools" 
            name="tools" 
            placeholder="e.g., ChatGPT, Notion, Zapier, Slack, Google Sheets"
          />
        </div>

        <div className="form-group">
          <label htmlFor="timeWasters">What tasks feel like a waste of time? (comma-separated)</label>
          <textarea 
            id="timeWasters" 
            name="timeWasters" 
            placeholder="e.g., Chasing invoices, Manual data entry, Scheduling back-and-forth"
            rows={2}
          />
        </div>

        <button type="submit" className="submit-btn">
          🔍 Analyze My Work
        </button>
      </form>

      <div id="results"></div>

      <footer>
        <p>Built with the 3-3-3 Framework • Data helps us improve • <a href="/privacy">Privacy</a></p>
      </footer>
    </main>
  );
}
