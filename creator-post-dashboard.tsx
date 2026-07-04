import { useState, useRef } from "react";

const PLATFORMS = [
  {
    id: "twitter",
    name: "Twitter / X",
    color: "#1D9BF0",
    darkColor: "#0A1628",
    icon: "𝕏",
    maxChars: 280,
    postMode: "intent", // opens with text pre-filled
    hint: "One punchy insight. No hashtag spam. Strong opinion.",
    launchLabel: "Open & Post →",
    launchNote: "Caption pre-filled in composer",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "#0A66C2",
    darkColor: "#00091A",
    icon: "in",
    maxChars: 3000,
    postMode: "copy_open",
    hint: "Professional story arc. Bold first line. Lesson at end.",
    launchLabel: "Copy + Open →",
    launchNote: "Caption copied — just paste & post",
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "#E1306C",
    darkColor: "#1A0010",
    icon: "◈",
    maxChars: 2200,
    postMode: "copy_open",
    hint: "Aesthetic caption. Dots for spacing. 5–10 niche hashtags.",
    launchLabel: "Copy + Open →",
    launchNote: "Caption copied — upload reel & paste",
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#FE2C55",
    darkColor: "#1A0008",
    icon: "♪",
    maxChars: 2200,
    postMode: "copy_open",
    hint: "Hook in first 3 words. Trending audio mention. CTA to duet.",
    launchLabel: "Copy + Open →",
    launchNote: "Caption copied — upload & paste",
  },
  {
    id: "youtube",
    name: "YouTube Shorts",
    color: "#FF0000",
    darkColor: "#1A0000",
    icon: "▶",
    maxChars: 500,
    postMode: "copy_open",
    hint: "Short punchy description. Subscribe CTA.",
    launchLabel: "Copy + Open Studio →",
    launchNote: "Caption copied — paste in description",
  },
];

const PLATFORM_URLS = {
  twitter: (text) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
  linkedin: () => `https://www.linkedin.com/feed/?shareActive=true`,
  instagram: () => `https://www.instagram.com/`,
  tiktok: () => `https://www.tiktok.com/upload`,
  youtube: () => `https://studio.youtube.com/`,
};

export default function CreatorDash() {
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [audience, setAudience] = useState("");
  const [selected, setSelected] = useState(PLATFORMS.map(p => p.id));
  const [captions, setCaptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState({}); // per-platform: idle | copied | opened
  const [postAll, setPostAll] = useState(false);

  const togglePlatform = (id) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const generate = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    setCaptions({});
    setStatus({});

    const active = PLATFORMS.filter(p => selected.includes(p.id));
    const prompt = `You are an expert social media strategist. Convert this video content into platform-native captions.

Video Title: ${title || "Untitled"}
Target Audience: ${audience || "General"}
Transcript / Description:
${transcript}

Generate captions for:
${active.map(p => `- ${p.name} (max ${p.maxChars} chars): ${p.hint}`).join("\n")}

Rules:
- Write each caption in the NATIVE tone and format of that platform — they must feel completely different
- Include hashtags for Instagram and TikTok (5–10 niche ones), LinkedIn (2–3), none for Twitter/YouTube
- Use emojis where they fit naturally
- Make hooks platform-specific and attention-grabbing
- Stay under character limits
- For Twitter, stay well under 280 chars

Return ONLY valid JSON. Keys are exactly: ${active.map(p => `"${p.id}"`).join(", ")}
Values are the full caption strings. No markdown, no backticks, no explanation.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.map(c => c.text || "").join("") || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      setCaptions(JSON.parse(clean));
    } catch {
      setError("Generation failed — check your input and try again.");
    } finally {
      setLoading(false);
    }
  };

  const launchPlatform = (platform, caption) => {
    if (platform.postMode === "intent") {
      window.open(PLATFORM_URLS[platform.id](caption), "_blank");
      setStatus(s => ({ ...s, [platform.id]: "opened" }));
    } else {
      navigator.clipboard.writeText(caption).then(() => {
        setStatus(s => ({ ...s, [platform.id]: "copied" }));
        setTimeout(() => {
          window.open(PLATFORM_URLS[platform.id](), "_blank");
          setStatus(s => ({ ...s, [platform.id]: "opened" }));
        }, 600);
      });
    }
  };

  const launchAll = () => {
    setPostAll(true);
    const active = PLATFORMS.filter(p => captions[p.id]);
    active.forEach((p, i) => {
      setTimeout(() => launchPlatform(p, captions[p.id]), i * 800);
    });
    setTimeout(() => setPostAll(false), active.length * 800 + 500);
  };

  const hasResults = Object.keys(captions).length > 0;
  const activeCount = selected.length;
  const pct = (len, max) => Math.min(100, Math.round((len / max) * 100));

  return (
    <div style={{ minHeight: "100vh", background: "#07070E", color: "#EEEEFF", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; }
        input:focus, textarea:focus, select:focus { outline: none; border-color: #F97316 !important; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(90deg, #0C0C18 0%, #120A1E 100%)", borderBottom: "1px solid #1A1A30", padding: "18px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 38, height: 38, background: "linear-gradient(135deg, #F97316, #EF4444)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900, color: "#fff" }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>PostAll</div>
            <div style={{ fontSize: 12, color: "#6B6B8A" }}>One reel. Every platform. Done.</div>
          </div>
        </div>
        {hasResults && (
          <div style={{ fontSize: 12, color: "#6B6B8A" }}>
            {Object.keys(captions).length} captions ready
          </div>
        )}
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "28px 20px" }}>

        {/* Input Card */}
        <div style={{ background: "#0C0C1A", border: "1px solid #1C1C30", borderRadius: 18, padding: 26, marginBottom: 24 }}>

          <div style={{ display: "flex", gap: 14, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ flex: 2, minWidth: 180 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#6B6B8A", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.07em" }}>Video Title</div>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. How I grew 10k followers in 30 days"
                style={{ width: "100%", background: "#060610", border: "1px solid #222238", borderRadius: 10, color: "#EEEEFF", fontSize: 14, padding: "11px 14px", fontFamily: "inherit", transition: "border-color 0.2s" }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 140 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#6B6B8A", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.07em" }}>Target Audience</div>
              <input
                value={audience}
                onChange={e => setAudience(e.target.value)}
                placeholder="e.g. Creators, founders"
                style={{ width: "100%", background: "#060610", border: "1px solid #222238", borderRadius: 10, color: "#EEEEFF", fontSize: 14, padding: "11px 14px", fontFamily: "inherit", transition: "border-color 0.2s" }}
              />
            </div>
          </div>

          <div style={{ fontSize: 11, fontWeight: 700, color: "#6B6B8A", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.07em" }}>Transcript or What Your Reel Covers *</div>
          <textarea
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            placeholder="Paste your video transcript, or describe what you talked about in detail. The more context you give, the better the captions..."
            style={{ width: "100%", minHeight: 120, background: "#060610", border: "1px solid #222238", borderRadius: 10, color: "#EEEEFF", fontSize: 14, padding: "13px 15px", fontFamily: "inherit", resize: "vertical", lineHeight: 1.6, transition: "border-color 0.2s" }}
          />

          {/* Platform Selector */}
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6B6B8A", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.07em" }}>Post To</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {PLATFORMS.map(p => {
                const on = selected.includes(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    style={{
                      padding: "8px 16px", borderRadius: 20, fontSize: 13, fontWeight: 700,
                      border: `1.5px solid ${on ? p.color : "#222238"}`,
                      background: on ? `${p.color}18` : "transparent",
                      color: on ? p.color : "#44445A",
                      cursor: "pointer", transition: "all 0.15s", userSelect: "none",
                      display: "flex", alignItems: "center", gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 15 }}>{p.icon}</span> {p.name}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generate}
            disabled={loading || !transcript.trim() || activeCount === 0}
            style={{
              marginTop: 20, width: "100%", padding: "15px",
              background: loading ? "#1A1A2E" : "linear-gradient(135deg, #F97316 0%, #EF4444 100%)",
              color: loading ? "#444" : "#fff",
              border: "none", borderRadius: 12, fontSize: 15, fontWeight: 800,
              cursor: loading || !transcript.trim() ? "not-allowed" : "pointer",
              letterSpacing: "0.01em", transition: "opacity 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            {loading ? (
              <>
                <span style={{ display: "inline-block", width: 16, height: 16, border: "2px solid #F97316", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                Writing captions for {activeCount} platforms...
              </>
            ) : `⚡ Generate ${activeCount} Caption${activeCount !== 1 ? "s" : ""}`}
          </button>

          {error && (
            <div style={{ marginTop: 14, background: "#1A0A0A", border: "1px solid #7F1D1D", borderRadius: 10, padding: "12px 16px", color: "#FCA5A5", fontSize: 13 }}>
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Results */}
        {hasResults && (
          <>
            {/* Post All Banner */}
            <div style={{
              background: "linear-gradient(135deg, #1A0E00, #200A00)",
              border: "1px solid #F9731630",
              borderRadius: 14, padding: "18px 22px", marginBottom: 22,
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap",
            }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#FED7AA" }}>🚀 Ready to post everywhere</div>
                <div style={{ fontSize: 12, color: "#9A6A40", marginTop: 3 }}>
                  Twitter/X opens pre-filled · Instagram, TikTok, LinkedIn & YouTube copy caption then open
                </div>
              </div>
              <button
                onClick={launchAll}
                disabled={postAll}
                style={{
                  padding: "12px 26px", background: postAll ? "#3D1F00" : "linear-gradient(135deg, #F97316, #EF4444)",
                  color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 800,
                  cursor: postAll ? "not-allowed" : "pointer", whiteSpace: "nowrap",
                  animation: postAll ? "pulse 1s infinite" : "none",
                }}
              >
                {postAll ? "Opening platforms..." : "🌐 Launch All Platforms"}
              </button>
            </div>

            {/* Platform Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 18 }}>
              {PLATFORMS.filter(p => captions[p.id]).map(p => {
                const text = captions[p.id] || "";
                const charPct = pct(text.length, p.maxChars);
                const st = status[p.id];

                return (
                  <div
                    key={p.id}
                    style={{
                      background: p.darkColor,
                      border: `1px solid ${p.color}30`,
                      borderRadius: 16, padding: 20,
                      animation: "slideUp 0.3s ease",
                      display: "flex", flexDirection: "column", gap: 12,
                    }}
                  >
                    {/* Card Header */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 32, height: 32, background: `${p.color}20`,
                          border: `1px solid ${p.color}40`, borderRadius: 8,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 14, fontWeight: 900, color: p.color,
                        }}>{p.icon}</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: p.color }}>{p.name}</div>
                      </div>
                      <div style={{
                        fontSize: 11, fontWeight: 700,
                        color: charPct > 90 ? "#F87171" : charPct > 70 ? "#FBBF24" : "#6EE7B7",
                        background: charPct > 90 ? "#1A0A0A" : charPct > 70 ? "#1A1200" : "#021A0E",
                        padding: "3px 8px", borderRadius: 6,
                      }}>
                        {text.length}/{p.maxChars}
                      </div>
                    </div>

                    {/* Editable Caption */}
                    <textarea
                      value={text}
                      onChange={e => setCaptions(prev => ({ ...prev, [p.id]: e.target.value }))}
                      style={{
                        background: "#00000033", border: `1px solid ${p.color}20`,
                        borderRadius: 10, color: "#DDDDF0", fontSize: 13,
                        padding: "12px 14px", fontFamily: "inherit", resize: "vertical",
                        minHeight: 120, lineHeight: 1.65, outline: "none",
                        transition: "border-color 0.2s", width: "100%",
                      }}
                    />

                    {/* Status / Launch Button */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ fontSize: 11, color: "#44445A", fontStyle: "italic", flex: 1 }}>
                        {st === "copied" && <span style={{ color: "#6EE7B7" }}>✓ Caption copied — opening {p.name}...</span>}
                        {st === "opened" && <span style={{ color: p.color }}>✓ {p.name} opened</span>}
                        {!st && p.launchNote}
                      </div>
                      <button
                        onClick={() => launchPlatform(p, text)}
                        style={{
                          padding: "9px 16px",
                          background: st === "opened" ? `${p.color}20` : p.color,
                          color: st === "opened" ? p.color : "#fff",
                          border: `1px solid ${p.color}`,
                          borderRadius: 9, fontSize: 12, fontWeight: 700,
                          cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s",
                        }}
                      >
                        {st === "opened" ? "✓ Done" : p.launchLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer tip */}
            <div style={{ marginTop: 24, textAlign: "center", color: "#33334A", fontSize: 12 }}>
              💡 You can edit any caption before launching · Changes are saved automatically
            </div>
          </>
        )}

        {/* Empty state */}
        {!hasResults && !loading && (
          <div style={{ textAlign: "center", padding: "50px 20px", color: "#22223A" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🎬</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#33334A" }}>Paste your transcript to get started</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>PostAll writes every caption and gets you to each platform in one click.</div>
          </div>
        )}

      </div>
    </div>
  );
}
