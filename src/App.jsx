import { useState, useEffect, useRef } from "react";
import { fetchPosts, uploadPost, generateCaption, updatePost, deletePost, postNow, fetchLogs } from "./api";

const PLATFORMS = [
  { id: "youtube",   label: "YouTube",   color: "#FF0000", icon: "▶" },
  { id: "tiktok",    label: "TikTok",    color: "#69C9D0", icon: "♪" },
  { id: "instagram", label: "Instagram", color: "#E1306C", icon: "◈" },
  { id: "twitter",   label: "X / Twitter", color: "#1DA1F2", icon: "𝕏" },
  { id: "pinterest", label: "Pinterest", color: "#E60023", icon: "⊕" },
  { id: "facebook",  label: "Facebook",  color: "#1877F2", icon: "ƒ" },
];

const NICHES = ["Finance / Credit", "Spirituality / Numerology", "Self-Help", "Lifestyle", "Product Review"];

const STATUS_META = {
  scheduled: { label: "SCHEDULED", bg: "#0a1628", border: "#1e40af", text: "#60a5fa" },
  processing: { label: "PROCESSING", bg: "#1a1200", border: "#92400e", text: "#fbbf24" },
  partial:    { label: "PARTIAL",    bg: "#1a0f00", border: "#78350f", text: "#f59e0b" },
  posted:     { label: "POSTED",     bg: "#001a0a", border: "#065f46", text: "#34d399" },
  failed:     { label: "FAILED",     bg: "#1a0005", border: "#991b1b", text: "#f87171" },
  draft:      { label: "DRAFT",      bg: "#0f0f0f", border: "#374151", text: "#6b7280" },
};

export default function App() {
  const [posts, setPosts]               = useState([]);
  const [logs, setLogs]                 = useState([]);
  const [active, setActive]             = useState(null);
  const [tab, setTab]                   = useState("queue");
  const [loading, setLoading]           = useState(true);
  const [generating, setGenerating]     = useState(false);
  const [uploading, setUploading]       = useState(false);
  const [caption, setCaption]           = useState("");
  const [tags, setTags]                 = useState("");
  const [selectedNiche, setSelectedNiche] = useState("Finance / Credit");
  const [selectedPlatforms, setSelectedPlatforms] = useState(PLATFORMS.map(p => p.id));
  const [scheduledAt, setScheduledAt]   = useState("");
  const [tick, setTick]                 = useState(0);
  const fileRef                         = useRef();

  useEffect(() => {
    load();
    const t = setInterval(() => { load(); setTick(x => x + 1); }, 10000);
    return () => clearInterval(t);
  }, []);

  async function load() {
    try {
      const [p, l] = await Promise.all([fetchPosts(), fetchLogs()]);
      setPosts(Array.isArray(p) ? p : []);
      setLogs(Array.isArray(l) ? l : []);
    } catch { /* backend might not be up in preview */ }
    setLoading(false);
  }

  const pulse = tick % 2 === 0;
  const stats = {
    queued:  posts.filter(p => p.status === "scheduled").length,
    posted:  posts.filter(p => p.status === "posted").length,
    failed:  posts.filter(p => p.status === "failed").length,
    live:    PLATFORMS.filter(pl => posts.some(p => p.platforms?.includes(pl.id) && p.status === "posted")).length,
  };

  async function handleGenerate() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setGenerating(true);
    const res = await generateCaption(file.name, selectedNiche);
    setCaption(res.caption || "");
    setTags(res.tags || "");
    setGenerating(false);
  }

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file || !caption) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("niche", selectedNiche);
    fd.append("caption", caption);
    fd.append("tags", tags);
    fd.append("platforms", JSON.stringify(selectedPlatforms));
    if (scheduledAt) fd.append("scheduled_at", new Date(scheduledAt).toISOString());
    await uploadPost(fd);
    setCaption(""); setTags(""); setScheduledAt("");
    if (fileRef.current) fileRef.current.value = "";
    setUploading(false);
    setTab("queue");
    load();
  }

  async function handlePostNow(id) {
    await postNow(id);
    load();
  }

  async function handleDelete(id) {
    await deletePost(id);
    setPosts(p => p.filter(x => x.id !== id));
  }

  function togglePlatform(id) {
    setSelectedPlatforms(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }

  const TABS = ["queue", "new", "logs"];

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bebas+Neue&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #060608; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #0a0a0c; }
    ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
    @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
    @keyframes spin { to{transform:rotate(360deg)} }
    input, textarea, select { color-scheme: dark; }
    button:hover { opacity: 0.85; }
  `;

  return (
    <>
      <style>{css}</style>
      <div style={{ fontFamily: "'Space Mono', monospace", background: "#060608", minHeight: "100vh", color: "#e2e8f0" }}>

        {/* Header */}
        <div style={{ borderBottom: "1px solid #1a2332", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(6,6,8,0.98)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: "'Bebas Neue'", fontSize: 28, letterSpacing: 4, color: "#00ff88", textShadow: "0 0 20px rgba(0,255,136,0.4)" }}>AUTOPOSTER</div>
            <div style={{ fontSize: 9, color: "#334155", letterSpacing: 2 }}>SOCIAL COMMAND CENTER</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {loading && <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>SYNCING...</div>}
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: pulse ? "#00ff88" : "#004422", boxShadow: pulse ? "0 0 8px #00ff88" : "none", transition: "all 0.5s" }} />
            <span style={{ fontSize: 9, color: "#00ff88", letterSpacing: 2 }}>LIVE</span>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 20px" }}>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
            {[["⏱", "QUEUED", stats.queued], ["✓", "POSTED", stats.posted], ["!", "FAILED", stats.failed], ["◉", "PLATFORMS LIVE", stats.live]].map(([icon, label, val], i) => (
              <div key={i} style={{ background: "#0a0c10", border: "1px solid #1a2332", borderRadius: 4, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontSize: 20, opacity: 0.5 }}>{icon}</div>
                <div>
                  <div style={{ fontFamily: "'Bebas Neue'", fontSize: 32, color: "#00ff88", lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: "1px solid #1a2332" }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: "10px 20px", background: "none", border: "none", borderBottom: tab === t ? "2px solid #00ff88" : "2px solid transparent", color: tab === t ? "#00ff88" : "#475569", cursor: "pointer", fontFamily: "'Space Mono'", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", transition: "all 0.2s" }}>
                {t === "new" ? "+ NEW POST" : t.toUpperCase()}
              </button>
            ))}
          </div>

          {/* QUEUE TAB */}
          {tab === "queue" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, animation: "fadeUp 0.3s ease" }}>
              {posts.length === 0 && !loading && (
                <div style={{ textAlign: "center", padding: 48, color: "#334155", fontSize: 12 }}>
                  No posts yet. Add your first post →
                </div>
              )}
              {posts.map(item => {
                const st = STATUS_META[item.status] || STATUS_META.draft;
                const isOpen = active === item.id;
                const results = item.results || {};
                return (
                  <div key={item.id} style={{ background: "#0a0c10", border: `1px solid ${isOpen ? "#1e40af" : "#1a2332"}`, borderRadius: 4, overflow: "hidden", transition: "border-color 0.2s" }}>
                    <div onClick={() => setActive(isOpen ? null : item.id)} style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                      <div style={{ fontSize: 18, opacity: 0.4 }}>{item.type === "video" ? "▶" : "◈"}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: "#e2e8f0", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.filename}</div>
                        <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{item.niche} · {item.scheduled_at ? new Date(item.scheduled_at).toLocaleString() : "Not scheduled"}</div>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        {(item.platforms || []).map(pid => {
                          const pl = PLATFORMS.find(p => p.id === pid);
                          return pl ? <span key={pid} style={{ fontSize: 13, color: pl.color }}>{pl.icon}</span> : null;
                        })}
                      </div>
                      <div style={{ padding: "3px 8px", background: st.bg, border: `1px solid ${st.border}`, borderRadius: 2, fontSize: 9, color: st.text, letterSpacing: 2 }}>{st.label}</div>
                      <div style={{ color: "#334155", fontSize: 12 }}>{isOpen ? "▲" : "▼"}</div>
                    </div>
                    {isOpen && (
                      <div style={{ borderTop: "1px solid #1a2332", padding: "14px 16px", animation: "fadeUp 0.2s ease" }}>
                        {item.caption && <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{item.caption}</div>}
                        {item.tags && <div style={{ fontSize: 10, color: "#00ff88", opacity: 0.7, marginBottom: 12 }}>{item.tags}</div>}
                        {Object.keys(results).length > 0 && (
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 6 }}>PLATFORM RESULTS</div>
                            {Object.entries(results).map(([plat, res]) => (
                              <div key={plat} style={{ fontSize: 10, color: res.success ? "#34d399" : "#f87171", marginBottom: 3 }}>
                                {res.success ? "✓" : "✗"} {plat}: {res.message}
                              </div>
                            ))}
                          </div>
                        )}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          {["draft", "scheduled"].includes(item.status) && (
                            <button onClick={() => handlePostNow(item.id)} style={{ padding: "6px 14px", background: "#001a0a", border: "1px solid #065f46", borderRadius: 2, color: "#34d399", fontSize: 10, cursor: "pointer", fontFamily: "'Space Mono'", letterSpacing: 1 }}>▶ POST NOW</button>
                          )}
                          {item.status === "failed" && (
                            <button onClick={() => handlePostNow(item.id)} style={{ padding: "6px 14px", background: "#1a1200", border: "1px solid #92400e", borderRadius: 2, color: "#fbbf24", fontSize: 10, cursor: "pointer", fontFamily: "'Space Mono'", letterSpacing: 1 }}>↺ RETRY</button>
                          )}
                          <button onClick={() => handleDelete(item.id)} style={{ padding: "6px 14px", background: "#1a0005", border: "1px solid #7f1d1d", borderRadius: 2, color: "#f87171", fontSize: 10, cursor: "pointer", fontFamily: "'Space Mono'", letterSpacing: 1 }}>✕ REMOVE</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* NEW POST TAB */}
          {tab === "new" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, animation: "fadeUp 0.3s ease" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {/* File drop */}
                <div style={{ background: "#0a0c10", border: "2px dashed #1e293b", borderRadius: 4, padding: "24px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>⬆</div>
                  <div style={{ fontSize: 10, color: "#475569", marginBottom: 12, letterSpacing: 1 }}>SELECT MEDIA FILE</div>
                  <input ref={fileRef} type="file" accept="video/*,image/*" style={{ width: "100%", background: "#060608", border: "1px solid #1e293b", borderRadius: 2, padding: "8px 10px", color: "#94a3b8", fontFamily: "'Space Mono'", fontSize: 10 }} />
                </div>

                {/* Niche */}
                <div style={{ background: "#0a0c10", border: "1px solid #1a2332", borderRadius: 4, padding: "14px 16px" }}>
                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3, marginBottom: 10 }}>CONTENT NICHE</div>
                  {NICHES.map(n => (
                    <button key={n} onClick={() => setSelectedNiche(n)} style={{ display: "block", width: "100%", padding: "7px 12px", marginBottom: 5, background: selectedNiche === n ? "#001a0a" : "transparent", border: `1px solid ${selectedNiche === n ? "#065f46" : "#1e293b"}`, borderRadius: 2, color: selectedNiche === n ? "#34d399" : "#475569", fontSize: 10, cursor: "pointer", fontFamily: "'Space Mono'", textAlign: "left", letterSpacing: 1, transition: "all 0.2s" }}>{n}</button>
                  ))}
                </div>

                {/* Platforms */}
                <div style={{ background: "#0a0c10", border: "1px solid #1a2332", borderRadius: 4, padding: "14px 16px" }}>
                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3, marginBottom: 10 }}>POST TO PLATFORMS</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {PLATFORMS.map(p => {
                      const on = selectedPlatforms.includes(p.id);
                      return (
                        <button key={p.id} onClick={() => togglePlatform(p.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", background: on ? `${p.color}18` : "#111", border: `1px solid ${on ? p.color : "#1e293b"}`, borderRadius: 2, cursor: "pointer", color: on ? p.color : "#475569", fontSize: 10, fontFamily: "'Space Mono'", transition: "all 0.2s" }}>
                          <span>{p.icon}</span> {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ background: "#0a0c10", border: "1px solid #1a2332", borderRadius: 4, padding: "14px 16px", flex: 1 }}>
                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3, marginBottom: 12 }}>AI CAPTION ENGINE (DEEPSEEK)</div>
                  <button onClick={handleGenerate} disabled={generating} style={{ width: "100%", padding: "10px", background: "#00ff8812", border: "1px solid #00ff88", borderRadius: 2, color: "#00ff88", fontSize: 11, cursor: "pointer", fontFamily: "'Space Mono'", letterSpacing: 2, marginBottom: 14, transition: "all 0.2s" }}>
                    {generating ? "◌ GENERATING..." : "⚡ GENERATE CAPTION"}
                  </button>

                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 5 }}>CAPTION</div>
                  <textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Caption appears here after generation..." rows={5} style={{ width: "100%", background: "#060608", border: "1px solid #1e293b", borderRadius: 2, padding: "10px", color: "#e2e8f0", fontFamily: "'Space Mono'", fontSize: 10, outline: "none", resize: "vertical", lineHeight: 1.7, marginBottom: 10 }} />

                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 5 }}>HASHTAGS</div>
                  <input value={tags} onChange={e => setTags(e.target.value)} placeholder="#hashtags #here" style={{ width: "100%", background: "#060608", border: "1px solid #1e293b", borderRadius: 2, padding: "8px 10px", color: "#00ff88", fontFamily: "'Space Mono'", fontSize: 10, outline: "none", marginBottom: 12 }} />

                  <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 5 }}>SCHEDULE DATE/TIME (optional)</div>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} style={{ width: "100%", background: "#060608", border: "1px solid #1e293b", borderRadius: 2, padding: "8px 10px", color: "#94a3b8", fontFamily: "'Space Mono'", fontSize: 10, outline: "none" }} />
                </div>

                <button onClick={handleUpload} disabled={uploading} style={{ padding: "14px", background: "#00ff8812", border: "1px solid #00ff88", borderRadius: 4, color: "#00ff88", fontSize: 12, cursor: "pointer", fontFamily: "'Space Mono'", letterSpacing: 3, fontWeight: 700, transition: "all 0.2s" }}>
                  {uploading ? "◌ UPLOADING..." : "→ ADD TO QUEUE"}
                </button>
              </div>
            </div>
          )}

          {/* LOGS TAB */}
          {tab === "logs" && (
            <div style={{ animation: "fadeUp 0.3s ease" }}>
              {logs.length === 0 && <div style={{ textAlign: "center", padding: 48, color: "#334155", fontSize: 12 }}>No logs yet.</div>}
              {logs.map((log, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "8px 0", borderBottom: "1px solid #0f172a" }}>
                  <div style={{ fontSize: 12, color: log.success ? "#34d399" : "#f87171", minWidth: 14 }}>{log.success ? "✓" : "✗"}</div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 10, color: "#60a5fa", marginRight: 8 }}>{log.platform?.toUpperCase()}</span>
                    <span style={{ fontSize: 10, color: "#94a3b8" }}>{log.message}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#334155", whiteSpace: "nowrap" }}>{new Date(log.created_at).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #0f172a", display: "flex", justifyContent: "space-between" }}>
            <div style={{ fontSize: 9, color: "#1e293b", letterSpacing: 2 }}>EBSS WEB STUDIO · ebssweb.com</div>
            <div style={{ fontSize: 9, color: "#1e293b", letterSpacing: 2 }}>TG → 7477833460</div>
          </div>
        </div>
      </div>
    </>
  );
}
