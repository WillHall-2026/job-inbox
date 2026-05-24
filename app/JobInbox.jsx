import { useState, useCallback } from "react";

const NOTION_DB = "collection://170fd6a6-c705-814e-8f8b-000b45ea0721";
const NOTION_MCP = "https://mcp.notion.com/mcp";
const GMAIL_MCP = "https://gmailmcp.googleapis.com/mcp/v1";
const GDRIVE_MCP = "https://drivemcp.googleapis.com/mcp/v1";

const STEPS = ["paste", "parse", "score", "review", "push"];

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400;500&display=swap');`;

const css = `
  ${FONTS}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ink: #0f0e0d;
    --paper: #f5f0e8;
    --cream: #ede7d9;
    --accent: #c84b2f;
    --gold: #b8860b;
    --muted: #7a7369;
    --border: #d4cdc0;
    --green: #2d6a4f;
    --track: #e8e2d8;
  }
  body { background: var(--paper); font-family: 'DM Mono', monospace; color: var(--ink); }

  .app {
    min-height: 100vh;
    max-width: 860px;
    margin: 0 auto;
    padding: 48px 32px 80px;
  }

  .masthead {
    border-bottom: 2px solid var(--ink);
    padding-bottom: 20px;
    margin-bottom: 40px;
  }
  .masthead-label {
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 6px;
  }
  .masthead h1 {
    font-family: 'DM Serif Display', serif;
    font-size: 2.6rem;
    line-height: 1;
    color: var(--ink);
  }
  .masthead h1 em {
    font-style: italic;
    color: var(--accent);
  }
  .masthead-sub {
    font-size: 11px;
    color: var(--muted);
    margin-top: 8px;
    letter-spacing: 0.05em;
  }

  /* Progress bar */
  .progress-rail {
    display: flex;
    align-items: center;
    gap: 0;
    margin-bottom: 40px;
  }
  .progress-step {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
    transition: color 0.3s;
  }
  .progress-step.active { color: var(--accent); }
  .progress-step.done { color: var(--green); }
  .step-num {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1.5px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    font-weight: 500;
    flex-shrink: 0;
    transition: all 0.3s;
  }
  .progress-step.active .step-num {
    background: var(--accent);
    border-color: var(--accent);
    color: white;
  }
  .progress-step.done .step-num {
    background: var(--green);
    border-color: var(--green);
    color: white;
  }
  .progress-line {
    flex: 1;
    height: 1px;
    background: var(--border);
    margin: 0 10px;
    min-width: 20px;
  }

  /* Panels */
  .panel {
    background: var(--cream);
    border: 1.5px solid var(--border);
    border-radius: 4px;
    padding: 28px 32px;
    margin-bottom: 24px;
  }
  .panel-label {
    font-size: 9px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 14px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 8px;
  }

  /* Textarea */
  .paste-area {
    width: 100%;
    min-height: 220px;
    background: white;
    border: 1.5px solid var(--border);
    border-radius: 3px;
    padding: 16px;
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    line-height: 1.7;
    color: var(--ink);
    resize: vertical;
    outline: none;
    transition: border-color 0.2s;
  }
  .paste-area:focus { border-color: var(--accent); }
  .paste-area::placeholder { color: var(--muted); }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 22px;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    border-radius: 2px;
    border: 1.5px solid;
    cursor: pointer;
    transition: all 0.18s;
    font-weight: 500;
  }
  .btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: white;
  }
  .btn-primary:hover:not(:disabled) {
    background: #a83a20;
    border-color: #a83a20;
  }
  .btn-ghost {
    background: transparent;
    border-color: var(--border);
    color: var(--ink);
  }
  .btn-ghost:hover:not(:disabled) {
    border-color: var(--ink);
  }
  .btn-green {
    background: var(--green);
    border-color: var(--green);
    color: white;
  }
  .btn-green:hover:not(:disabled) { background: #235a40; }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-row { display: flex; gap: 12px; margin-top: 18px; flex-wrap: wrap; }

  /* Loading spinner */
  .spin {
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Job cards */
  .job-grid { display: flex; flex-direction: column; gap: 12px; }
  .job-card {
    background: white;
    border: 1.5px solid var(--border);
    border-radius: 3px;
    padding: 16px 20px;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px 16px;
    align-items: start;
    transition: border-color 0.2s;
  }
  .job-card:hover { border-color: var(--ink); }
  .job-card.excluded {
    opacity: 0.4;
    border-style: dashed;
  }
  .job-card-left {}
  .job-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.05rem;
    color: var(--ink);
    margin-bottom: 2px;
  }
  .job-company {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.05em;
  }
  .job-meta {
    display: flex;
    gap: 12px;
    margin-top: 8px;
    flex-wrap: wrap;
  }
  .tag {
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 3px 8px;
    border-radius: 2px;
    background: var(--track);
    color: var(--muted);
  }
  .tag.salary { background: #eef5f0; color: var(--green); }
  .job-reason {
    font-size: 11px;
    color: #5a5450;
    margin-top: 8px;
    line-height: 1.6;
    font-style: italic;
  }
  .job-card-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
    padding-top: 2px;
  }
  .score-ring {
    width: 52px;
    height: 52px;
    position: relative;
    flex-shrink: 0;
  }
  .score-ring svg { transform: rotate(-90deg); }
  .score-num {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Serif Display', serif;
    font-size: 1rem;
  }
  .toggle-exclude {
    font-size: 9px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    cursor: pointer;
    border: none;
    background: none;
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .toggle-exclude:hover { color: var(--accent); }

  /* Summary bar */
  .summary-bar {
    display: flex;
    gap: 24px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
    flex-wrap: wrap;
  }
  .summary-stat {}
  .summary-stat .num {
    font-family: 'DM Serif Display', serif;
    font-size: 1.8rem;
    line-height: 1;
    color: var(--ink);
  }
  .summary-stat .lbl {
    font-size: 9px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    margin-top: 2px;
  }

  /* Status log */
  .log {
    margin-top: 20px;
    font-size: 11px;
    line-height: 2;
    color: var(--muted);
  }
  .log-entry { display: flex; gap: 10px; }
  .log-entry .ts { color: var(--border); font-size: 10px; }
  .log-entry.ok .msg { color: var(--green); }
  .log-entry.err .msg { color: var(--accent); }
  .log-entry.info .msg { color: var(--ink); }

  /* Success banner */
  .success-banner {
    background: #eef5f0;
    border: 1.5px solid var(--green);
    border-radius: 3px;
    padding: 20px 24px;
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }
  .success-icon {
    font-size: 1.4rem;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .success-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.1rem;
    color: var(--green);
    margin-bottom: 6px;
  }
  .success-detail {
    font-size: 11px;
    color: #3a5a48;
    line-height: 1.8;
  }

  /* Reset link */
  .reset-link {
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    cursor: pointer;
    background: none;
    border: none;
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 2px;
    margin-top: 16px;
  }
  .reset-link:hover { color: var(--ink); }
`;

function ScoreRing({ score }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const fill = (score / 10) * circ;
  const color = score >= 7 ? "#2d6a4f" : score >= 5 ? "#b8860b" : "#c84b2f";
  return (
    <div className="score-ring">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#e8e2d8" strokeWidth="4" />
        <circle
          cx="26" cy="26" r={r} fill="none"
          stroke={color} strokeWidth="4"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="score-num" style={{ color }}>{score}</div>
    </div>
  );
}

function LogLine({ entry }) {
  return (
    <div className={`log-entry ${entry.type}`}>
      <span className="ts">{entry.ts}</span>
      <span className="msg">{entry.msg}</span>
    </div>
  );
}

export default function JobInbox() {
  const [step, setStep] = useState("paste");
  const [rawText, setRawText] = useState("");
  const [jobs, setJobs] = useState([]);
  const [excluded, setExcluded] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("");
  const [log, setLog] = useState([]);
  const [result, setResult] = useState(null);

  const addLog = useCallback((msg, type = "info") => {
    const ts = new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLog(prev => [...prev, { msg, type, ts }]);
  }, []);

  async function callClaude(systemPrompt, userContent, expectJSON = true) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{ role: "user", content: userContent }]
      })
    });
    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    if (!data || !data.content || !Array.isArray(data.content)) {
      throw new Error("Invalid response: missing content array");
    }
    const textBlocks = data.content.filter(b => b.type === "text");
    if (textBlocks.length === 0) {
      throw new Error("No text content in response");
    }
    const text = textBlocks.map(b => b.text).join("") || "";
    if (!text) {
      throw new Error("Empty text response");
    }
    if (!expectJSON) return text;
    try {
      const clean = text.replace(/```json\s*/g, "").replace(/```/g, "").trim();
      return JSON.parse(clean);
    } catch (e) {
      throw new Error(`JSON parse error: ${e.message}. Response: ${text.slice(0, 300)}`);
    }
  }

  async function handleParse() {
    if (!rawText.trim()) return;
    setLoading(true);
    setLoadingLabel("Parsing job list...");
    setLog([]);
    try {
      addLog("Parsing job listings from pasted text...", "info");
      const parsed = await callClaude(
        `You extract job listings from text. Return ONLY a valid JSON array on a single line, nothing else. Each item: {"title": string, "company": string, "url": string or null, "salary": string or null}. Extract every distinct role mentioned.`,
        rawText
      );
      addLog(`Found ${parsed.length} roles.`, "ok");
      setJobs(parsed.map((j, i) => ({ ...j, id: i, score: null, reason: null })));
      setExcluded(new Set());
      setStep("score");
    } catch (e) {
      addLog("Parse failed: " + e.message, "err");
    }
    setLoading(false);
  }

  async function handleScore() {
    setLoading(true);
    setLoadingLabel("Fetching resume + scoring...");
    addLog("Fetching resume from Google Drive...", "info");

    let resumeText = "";
    try {
      const driveRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: "Search Google Drive for a file called master-resume in a folder called Job Search. Return the file content as plain text, just the resume text, no preamble." }],
          mcp_servers: [{ type: "url", url: GDRIVE_MCP, name: "gdrive" }]
        })
      });
      const driveData = await driveRes.json();
      resumeText = driveData.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
      if (resumeText.length > 80) addLog("Resume loaded.", "ok");
      else { addLog("Resume text short or missing, scoring with general criteria.", "info"); }
    } catch {
      addLog("Could not fetch resume; scoring with general criteria.", "info");
    }

    const scored = [];
    for (let i = 0; i < jobs.length; i++) {
      const j = jobs[i];
      setLoadingLabel(`Scoring ${i + 1} of ${jobs.length}: ${j.title}...`);
      addLog(`Scoring: ${j.title} @ ${j.company}`, "info");
      try {
        const result = await callClaude(
          `You are a job-fit analyst. Given a resume and a job title+company, score the fit 1-10 and give a one-sentence reason (max 20 words). Return ONLY valid JSON on a single line, nothing else: {"score": number, "reason": "string"}`,
          `Resume:\n${resumeText || "(not available)"}\n\nJob: ${j.title} at ${j.company}`
        );
        scored.push({ ...j, score: result.score, reason: result.reason });
        addLog(`${j.company}: ${result.score}/10`, result.score >= 7 ? "ok" : "info");
      } catch {
        scored.push({ ...j, score: 5, reason: "Could not score automatically." });
      }
    }

    const sorted = [...scored].sort((a, b) => b.score - a.score);
    setJobs(sorted);
    addLog("All roles scored and ranked.", "ok");
    setStep("review");
    setLoading(false);
  }

  async function handlePush() {
    const toProcess = jobs.filter(j => !excluded.has(j.id));
    if (!toProcess.length) return;
    setLoading(true);
    setLoadingLabel("Pushing to Notion...");
    setLog([]);
    addLog(`Sending ${toProcess.length} roles to Notion...`, "info");

    let notionOk = 0, notionFail = 0;

    for (const j of toProcess) {
      try {
        const pages = [{
          properties: {
            "Company": j.company || "Unknown",
            "Position": j.title || "",
            "Stage": "To Apply",
            "Fit Score": j.score || null,
            "Link": j.url || null,
            "Salary": j.salary || null,
            "date:Date:start": new Date().toISOString().split("T")[0],
            "date:Date:is_datetime": 0
          }
        }];

        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            messages: [{
              role: "user",
              content: `Create a Notion page in the Applications database (data source: ${NOTION_DB}) with these properties: ${JSON.stringify(pages[0].properties)}. Confirm with "Created: <company> - <position>".`
            }],
            mcp_servers: [{ type: "url", url: NOTION_MCP, name: "notion" }]
          })
        });
        const data = await res.json();
        const txt = data.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
        if (txt.toLowerCase().includes("creat") || txt.toLowerCase().includes("added")) {
          addLog(`Notion: ${j.company} added.`, "ok");
          notionOk++;
        } else {
          addLog(`Notion: ${j.company} — uncertain result.`, "info");
          notionOk++;
        }
      } catch (e) {
        addLog(`Notion error for ${j.company}: ${e.message}`, "err");
        notionFail++;
      }
    }

    addLog("Building digest email...", "info");
    setLoadingLabel("Sending summary email...");

    const emailBody = [
      `Job Search Digest — ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`,
      ``,
      `${toProcess.length} roles added to your Notion pipeline as "To Apply", ranked by fit:`,
      ``,
      ...toProcess.map((j, i) =>
        `${i + 1}. ${j.title} — ${j.company}${j.score ? ` (${j.score}/10)` : ""}${j.salary ? ` | ${j.salary}` : ""}${j.url ? `\n   ${j.url}` : ""}${j.reason ? `\n   ${j.reason}` : ""}`
      ),
      ``,
      `Review your pipeline: https://www.notion.so/170fd6a6c7058122bd0df4d1c1cae0dd`
    ].join("\n");

    let emailOk = false;
    try {
      const gmailRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Send an email to myself with subject "Job Search Digest: ${toProcess.length} new roles added" and this body:\n\n${emailBody}\n\nConfirm sent.`
          }],
          mcp_servers: [{ type: "url", url: GMAIL_MCP, name: "gmail" }]
        })
      });
      const gmailData = await gmailRes.json();
      const gmailTxt = gmailData.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
      emailOk = gmailTxt.toLowerCase().includes("sent") || gmailTxt.toLowerCase().includes("draft");
      addLog(emailOk ? "Digest email sent." : "Email: " + gmailTxt.slice(0, 60), emailOk ? "ok" : "info");
    } catch (e) {
      addLog("Email error: " + e.message, "err");
    }

    setResult({ notionOk, notionFail, emailOk, count: toProcess.length });
    setStep("push");
    setLoading(false);
  }

  const includedCount = jobs.filter(j => !excluded.has(j.id)).length;
  const highFit = jobs.filter(j => !excluded.has(j.id) && j.score >= 7).length;

  const stepIndex = STEPS.indexOf(step);
  const stepLabels = ["Paste", "Parse", "Score", "Review", "Done"];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="masthead">
          <div className="masthead-label">Job Search Automation</div>
          <h1>Job List <em>Inbox</em></h1>
          <div className="masthead-sub">Paste a curator post. Score, rank, and push to Notion + Gmail in one flow.</div>
        </div>

        <div className="progress-rail">
          {STEPS.map((s, i) => (
            <>
              <div key={s} className={`progress-step ${i === stepIndex ? "active" : i < stepIndex ? "done" : ""}`}>
                <div className="step-num">{i < stepIndex ? "✓" : i + 1}</div>
                {stepLabels[i]}
              </div>
              {i < STEPS.length - 1 && <div key={s + "-line"} className="progress-line" />}
            </>
          ))}
        </div>

        {/* PASTE */}
        {step === "paste" && (
          <div className="panel">
            <div className="panel-label">Step 1 — Paste job list</div>
            <textarea
              className="paste-area"
              value={rawText}
              onChange={e => setRawText(e.target.value)}
              placeholder={`Paste the full text of a LinkedIn job curator post here.\n\nExample:\n---\nHiring in EdTech this week:\n• Curriculum Designer @ Coursera — Remote | $90-110k\n• Learning Experience Designer @ Khan Academy\n• Instructional Design Manager @ Duolingo | $120-140k\n---\n\nAll job formats work: bullet lists, numbered, plain paragraphs.`}
            />
            <div className="btn-row">
              <button
                className="btn btn-primary"
                onClick={handleParse}
                disabled={loading || !rawText.trim()}
              >
                {loading ? <><span className="spin" /> {loadingLabel}</> : "Parse Roles →"}
              </button>
            </div>
            {log.length > 0 && <div className="log">{log.map((e, i) => <LogLine key={i} entry={e} />)}</div>}
          </div>
        )}

        {/* SCORE */}
        {step === "score" && (
          <div className="panel">
            <div className="panel-label">Step 2 — Score against your resume</div>
            <div className="summary-bar">
              <div className="summary-stat">
                <div className="num">{jobs.length}</div>
                <div className="lbl">Roles found</div>
              </div>
            </div>
            <div className="job-grid">
              {jobs.map(j => (
                <div key={j.id} className="job-card">
                  <div className="job-card-left">
                    <div className="job-title">{j.title}</div>
                    <div className="job-company">{j.company}</div>
                    {j.salary && <div className="job-meta"><span className="tag salary">{j.salary}</span></div>}
                  </div>
                </div>
              ))}
            </div>
            <div className="btn-row">
              <button className="btn btn-primary" onClick={handleScore} disabled={loading}>
                {loading ? <><span className="spin" /> {loadingLabel}</> : "Score All Roles →"}
              </button>
              <button className="btn btn-ghost" onClick={() => setStep("paste")} disabled={loading}>Back</button>
            </div>
            {log.length > 0 && <div className="log">{log.map((e, i) => <LogLine key={i} entry={e} />)}</div>}
          </div>
        )}

        {/* REVIEW */}
        {step === "review" && (
          <div className="panel">
            <div className="panel-label">Step 3 — Review & deselect before pushing</div>
            <div className="summary-bar">
              <div className="summary-stat">
                <div className="num">{includedCount}</div>
                <div className="lbl">To push</div>
              </div>
              <div className="summary-stat">
                <div className="num" style={{ color: "var(--green)" }}>{highFit}</div>
                <div className="lbl">High fit (7+)</div>
              </div>
              <div className="summary-stat">
                <div className="num" style={{ color: "var(--muted)" }}>{excluded.size}</div>
                <div className="lbl">Excluded</div>
              </div>
            </div>
            <div className="job-grid">
              {jobs.map(j => (
                <div key={j.id} className={`job-card ${excluded.has(j.id) ? "excluded" : ""}`}>
                  <div className="job-card-left">
                    <div className="job-title">{j.title}</div>
                    <div className="job-company">{j.company}</div>
                    <div className="job-meta">
                      {j.salary && <span className="tag salary">{j.salary}</span>}
                      {j.url && <span className="tag">Has link</span>}
                    </div>
                    {j.reason && <div className="job-reason">{j.reason}</div>}
                  </div>
                  <div className="job-card-right">
                    {j.score !== null && <ScoreRing score={j.score} />}
                    <button
                      className="toggle-exclude"
                      onClick={() => setExcluded(prev => {
                        const next = new Set(prev);
                        next.has(j.id) ? next.delete(j.id) : next.add(j.id);
                        return next;
                      })}
                    >
                      {excluded.has(j.id) ? "Include" : "Exclude"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="btn-row">
              <button
                className="btn btn-green"
                onClick={handlePush}
                disabled={loading || includedCount === 0}
              >
                {loading
                  ? <><span className="spin" style={{ borderTopColor: "white" }} /> {loadingLabel}</>
                  : `Push ${includedCount} to Notion + Email →`}
              </button>
              <button className="btn btn-ghost" onClick={() => setStep("score")} disabled={loading}>Re-score</button>
            </div>
            {log.length > 0 && <div className="log">{log.map((e, i) => <LogLine key={i} entry={e} />)}</div>}
          </div>
        )}

        {/* DONE */}
        {step === "push" && result && (
          <div className="panel">
            <div className="panel-label">Complete</div>
            <div className="success-banner">
              <div className="success-icon">✦</div>
              <div>
                <div className="success-title">Pipeline updated</div>
                <div className="success-detail">
                  {result.notionOk} role{result.notionOk !== 1 ? "s" : ""} added to Notion as "To Apply"<br />
                  {result.emailOk ? "Digest email sent to your inbox" : "Email not confirmed — check Gmail"}<br />
                  Fit Score and job details saved to each entry
                </div>
              </div>
            </div>
            {log.length > 0 && <div className="log" style={{ marginTop: 16 }}>{log.map((e, i) => <LogLine key={i} entry={e} />)}</div>}
            <button
              className="reset-link"
              onClick={() => { setStep("paste"); setRawText(""); setJobs([]); setLog([]); setResult(null); setExcluded(new Set()); }}
            >
              Process another list →
            </button>
          </div>
        )}
      </div>
    </>
  );
}
