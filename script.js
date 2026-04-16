const els = {
  resumeFile: document.getElementById("resumeFile"),
  resumeText: document.getElementById("resumeText"),
  jobText: document.getElementById("jobText"),
  roleTrack: document.getElementById("roleTrack"),
  seniority: document.getElementById("seniority"),
  strictMode: document.getElementById("strictMode"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  clearBtn: document.getElementById("clearBtn"),
  useSampleBtn: document.getElementById("useSampleBtn"),
  statusText: document.getElementById("statusText"),
  overallScore: document.getElementById("overallScore"),
  scoreRing: document.querySelector(".progress"),
  scoreBreakdown: document.getElementById("scoreBreakdown"),
  atsChecklist: document.getElementById("atsChecklist"),
  riskFlags: document.getElementById("riskFlags"),
  missingKeywords: document.getElementById("missingKeywords"),
  tailoredAdditions: document.getElementById("tailoredAdditions"),
  sectionCoverage: document.getElementById("sectionCoverage"),
  recommendations: document.getElementById("recommendations"),
  rewrittenBullets: document.getElementById("rewrittenBullets"),
  snapshot: document.getElementById("snapshot"),
  loadingOverlay: document.getElementById("loadingOverlay"),
  radarCanvas: document.getElementById("radarCanvas"),
  downloadReportBtn: document.getElementById("downloadReportBtn"),
  copySummaryBtn: document.getElementById("copySummaryBtn"),
};

const ACTION_VERBS = [
  "achieved", "accelerated", "analyzed", "architected", "automated", "built", "collaborated", "created",
  "delivered", "designed", "developed", "drove", "enhanced", "established", "executed", "generated",
  "implemented", "improved", "increased", "initiated", "launched", "led", "managed", "optimized",
  "orchestrated", "owned", "reduced", "resolved", "scaled", "streamlined", "supervised", "transformed",
];

const FILLER_WORDS = [
  "hardworking", "team player", "responsible for", "helped", "worked on", "various", "etc", "detail-oriented",
  "go-getter", "dynamic", "results-driven", "synergy", "passionate",
];

const SECTION_HEADERS = [
  "summary", "experience", "work experience", "education", "skills", "projects", "certifications", "awards",
  "achievements", "volunteer", "publications", "languages",
];

const SKILL_BANK = [
  "javascript", "typescript", "python", "java", "c++", "react", "next.js", "node.js", "express", "mongodb",
  "postgresql", "mysql", "redis", "graphql", "rest", "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
  "ci/cd", "git", "github", "linux", "machine learning", "deep learning", "nlp", "computer vision", "pytorch",
  "tensorflow", "scikit-learn", "data analysis", "pandas", "numpy", "power bi", "tableau", "figma", "ui/ux",
  "agile", "scrum", "product management", "system design", "microservices", "testing", "jest", "cypress",
  "playwright", "html", "css", "sass", "tailwind", "seo", "performance optimization", "security", "oauth",
  "api design", "firebase", "supabase", "prisma", "fastapi", "django", "flask",
];

const STOP_WORDS = new Set([
  "with", "that", "this", "from", "have", "will", "your", "into", "their", "our", "about", "including",
  "across", "using", "build", "strong", "ability", "experience", "responsibilities", "requirements", "team",
  "role", "work", "plus", "must", "nice", "need", "you", "for", "and", "the", "a", "an", "to", "of", "in",
  "on", "is", "are", "be", "as", "or", "at", "by", "it", "we", "they", "who", "can", "if", "all",
]);

const ROLE_PRIORITIES = {
  engineering: ["system design", "api design", "testing", "ci/cd", "docker", "kubernetes", "performance optimization"],
  data: ["python", "machine learning", "nlp", "pytorch", "tensorflow", "data analysis", "scikit-learn"],
  product: ["product management", "agile", "scrum", "data analysis", "tableau", "power bi"],
  design: ["ui/ux", "figma", "html", "css", "performance optimization", "testing"],
  marketing: ["seo", "data analysis", "tableau", "power bi", "performance optimization", "product management"],
  general: ["git", "testing", "agile", "system design", "data analysis", "performance optimization"],
};

const SENIORITY_TARGETS = {
  entry: { wordMin: 240, quantifiedRatio: 0.25, leadershipSignals: 1 },
  mid: { wordMin: 300, quantifiedRatio: 0.35, leadershipSignals: 2 },
  senior: { wordMin: 380, quantifiedRatio: 0.45, leadershipSignals: 3 },
  lead: { wordMin: 450, quantifiedRatio: 0.5, leadershipSignals: 4 },
};

let latestReport = null;

if (window.pdfjsLib) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
}

els.resumeFile.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  setStatus(`Parsing ${file.name}...`);
  toggleLoading(true);
  try {
    const text = await extractTextFromFile(file);
    els.resumeText.value = text.trim();
    setStatus(`Loaded ${file.name} successfully.`);
  } catch (error) {
    setStatus(`Could not parse file: ${error.message}`);
  } finally {
    toggleLoading(false);
  }
});

els.analyzeBtn.addEventListener("click", async () => {
  const resumeText = els.resumeText.value.trim();
  const jobText = els.jobText.value.trim();
  const settings = {
    roleTrack: els.roleTrack.value,
    seniority: els.seniority.value,
    strictMode: els.strictMode.checked,
  };

  if (!resumeText) {
    setStatus("Add resume text or upload a resume file first.");
    return;
  }

  toggleLoading(true);
  setStatus("Running multi-factor AI analysis...");

  await new Promise((resolve) => setTimeout(resolve, 280));
  const report = analyzeResume(resumeText, jobText, settings);
  latestReport = report;
  renderReport(report);

  toggleLoading(false);
  setStatus("Analysis complete.");
});

els.clearBtn.addEventListener("click", () => {
  els.resumeFile.value = "";
  els.resumeText.value = "";
  els.jobText.value = "";
  latestReport = null;
  resetUI();
  setStatus("Cleared.");
});

els.useSampleBtn.addEventListener("click", () => {
  els.resumeText.value = `ALEX MORGAN
San Francisco, CA | alexmorgan@email.com | linkedin.com/in/alexmorgan | github.com/alexmorgan

SUMMARY
Full Stack Engineer with 4 years of experience building SaaS platforms. Focused on performance, reliability, and scalable API design.

EXPERIENCE
Frontend Engineer - Nova Apps
- Shipped a React analytics workspace used by 11 enterprise teams and improved dashboard load speed by 38%.
- Built TypeScript component library and reduced duplicate UI implementation time by 42%.
- Collaborated with backend team to redesign API contracts and lowered integration defects by 29%.

Software Engineer Intern - Pixel Forge
- Automated QA checks for release builds and cut regression defects by 21%.

PROJECTS
- Built a task automation platform using React, Node.js, PostgreSQL, and Docker; supported 12k monthly active users.
- Created monitoring panel with alerting and reduced incident response time from 40 minutes to 16 minutes.

EDUCATION
B.S. in Computer Science

SKILLS
JavaScript, TypeScript, React, Node.js, PostgreSQL, Docker, CI/CD, Jest, HTML, CSS, AWS, Git`;

  els.jobText.value = `We are hiring a Full Stack Engineer with deep experience in React, TypeScript, Node.js, PostgreSQL, AWS, Docker, CI/CD, testing, and system design.

You will own features end-to-end, design scalable APIs, improve frontend performance, collaborate across design and product, and mentor junior developers.

Required: strong API design, automated testing, observability, and performance optimization in production systems.`;

  els.roleTrack.value = "engineering";
  els.seniority.value = "mid";
  els.strictMode.checked = false;

  setStatus("Demo resume loaded.");
});

els.downloadReportBtn.addEventListener("click", () => {
  if (!latestReport) {
    setStatus("Run analysis before downloading a report.");
    return;
  }

  const blob = new Blob([JSON.stringify(latestReport, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "resume-analysis-report.json";
  anchor.click();
  URL.revokeObjectURL(url);
  setStatus("Report downloaded.");
});

els.copySummaryBtn.addEventListener("click", async () => {
  if (!latestReport) {
    setStatus("Run analysis first to copy summary.");
    return;
  }

  const text = buildShareableSummary(latestReport);
  try {
    await navigator.clipboard.writeText(text);
    setStatus("Summary copied to clipboard.");
  } catch {
    setStatus("Clipboard blocked. Copy failed.");
  }
});

function setStatus(message) {
  els.statusText.textContent = message;
}

function toggleLoading(show) {
  els.loadingOverlay.classList.toggle("hidden", !show);
}

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/\r/g, "")
    .replace(/[\t ]+/g, " ")
    .trim();
}

function splitLines(text) {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function extractContactInfo(text) {
  const email = text.match(/[\w.-]+@[\w.-]+\.[A-Za-z]{2,}/);
  const phone = text.match(/(\+?\d[\d\s().-]{8,}\d)/);
  const linkedIn = text.match(/linkedin\.com\/in\/[A-Za-z0-9_-]+/i);
  const github = text.match(/github\.com\/[A-Za-z0-9_-]+/i);
  return {
    email: email?.[0] ?? "",
    phone: phone?.[0] ?? "",
    linkedIn: linkedIn?.[0] ?? "",
    github: github?.[0] ?? "",
  };
}

function detectSections(text) {
  const lowered = normalize(text);
  const found = SECTION_HEADERS.filter((header) =>
    new RegExp(`(^|\\n)\\s*${escapeRegex(header)}\\s*($|\\n)`, "m").test(lowered)
  );
  return [...new Set(found.map((h) => (h === "work experience" ? "experience" : h)))];
}

function extractBullets(lines) {
  return lines.filter((line) => /^([\-*•]|\d+\.)\s+/.test(line));
}

function stripBullet(line) {
  return line.replace(/^([\-*•]|\d+\.)\s+/, "").trim();
}

function extractSkills(text) {
  const lowered = normalize(text);
  return SKILL_BANK.filter((skill) =>
    new RegExp(`\\b${escapeRegex(skill)}\\b`, "i").test(lowered)
  );
}

function countQuantifiedBullets(bullets) {
  return bullets.filter((bullet) => /\d|%|\$|x\b|million|billion|kpi|sla|latency|uptime/i.test(bullet)).length;
}

function countActionVerbBullets(bullets) {
  return bullets.filter((bullet) => {
    const cleaned = stripBullet(bullet).toLowerCase();
    const firstWord = cleaned.split(/\s+/)[0] || "";
    return ACTION_VERBS.includes(firstWord);
  }).length;
}

function scoreAts(sections, contactInfo, lines, wordCount) {
  const requiredSections = ["summary", "experience", "education", "skills"];
  const optionalSections = ["projects", "certifications", "achievements"];

  const requiredHits = requiredSections.filter((s) => sections.includes(s)).length;
  const optionalHits = optionalSections.filter((s) => sections.includes(s)).length;

  const contactScore =
    (contactInfo.email ? 1 : 0) +
    (contactInfo.phone ? 1 : 0) +
    (contactInfo.linkedIn ? 1 : 0);

  const suspiciousFormatting = lines.filter((line) => /\|\s*\w+\s*\||\t{2,}/.test(line)).length;

  let score = 0;
  score += (requiredHits / requiredSections.length) * 58;
  score += (optionalHits / optionalSections.length) * 14;
  score += (contactScore / 3) * 14;
  score += wordCount >= 280 && wordCount <= 900 ? 14 : 8;
  score -= Math.min(10, suspiciousFormatting * 2);

  return clamp(Math.round(score), 0, 100);
}

function scoreRelevance(resumeSkills, jobSkills, resumeText, jobText) {
  if (!jobText.trim()) {
    return 55;
  }

  const overlap = resumeSkills.filter((skill) => jobSkills.includes(skill));
  const coverage = jobSkills.length ? overlap.length / jobSkills.length : 0;

  const keywordOverlap = jaccardSimilarity(tokenize(resumeText), tokenize(jobText));
  const score = coverage * 75 + keywordOverlap * 25;
  return clamp(Math.round(score), 0, 100);
}

function scoreImpact(bullets, quantifiedCount, actionCount) {
  if (bullets.length === 0) {
    return 25;
  }

  const quantifiedRatio = quantifiedCount / bullets.length;
  const actionRatio = actionCount / bullets.length;
  const avgBulletLength =
    bullets.reduce((acc, line) => acc + stripBullet(line).split(/\s+/).length, 0) / bullets.length;

  let score = quantifiedRatio * 52 + actionRatio * 33;
  if (avgBulletLength >= 12 && avgBulletLength <= 28) score += 15;
  else score += 8;

  return clamp(Math.round(score), 0, 100);
}

function scoreClarity(sentences, fillerHits, wordCount) {
  const avgSentenceWords =
    sentences.length > 0
      ? sentences.reduce((acc, sentence) => acc + sentence.split(/\s+/).length, 0) / sentences.length
      : 28;

  let sentenceScore = 100 - Math.abs(avgSentenceWords - 20) * 3;
  sentenceScore = clamp(sentenceScore, 40, 100);

  const fillerPenalty = Math.min(25, fillerHits * 3);
  const densityPenalty = wordCount > 1100 ? 12 : 0;

  return clamp(Math.round(sentenceScore - fillerPenalty - densityPenalty), 0, 100);
}

function scoreKeywords(missingKeywords, jobSkills) {
  if (!jobSkills.length) {
    return 50;
  }

  const kept = jobSkills.length - missingKeywords.length;
  return clamp(Math.round((kept / jobSkills.length) * 100), 0, 100);
}

function scoreSectionQuality(sections) {
  const important = ["summary", "experience", "skills", "education", "projects"];
  const hitCount = important.filter((item) => sections.includes(item)).length;
  return clamp(Math.round((hitCount / important.length) * 100), 0, 100);
}

function syllableCount(word) {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, "");
  if (cleaned.length <= 3) return 1;
  const vowelGroups = cleaned.match(/[aeiouy]{1,2}/g);
  let count = vowelGroups ? vowelGroups.length : 1;
  if (cleaned.endsWith("e")) count -= 1;
  return Math.max(count, 1);
}

function readabilityScore(text) {
  const sentences = splitSentences(text);
  const words = normalize(text).split(/\s+/).filter(Boolean);
  if (sentences.length === 0 || words.length === 0) return 45;

  const syllables = words.reduce((sum, word) => sum + syllableCount(word), 0);
  const sentenceLength = words.length / sentences.length;
  const syllablesPerWord = syllables / words.length;

  const flesch = 206.835 - 1.015 * sentenceLength - 84.6 * syllablesPerWord;
  return clamp(Math.round(flesch), 0, 100);
}

function redundancyScore(lines) {
  if (!lines.length) return 100;
  const buckets = {};
  lines.forEach((line) => {
    const key = stripBullet(normalize(line)).split(/\s+/).slice(0, 4).join(" ");
    if (!key) return;
    buckets[key] = (buckets[key] || 0) + 1;
  });

  const duplicateHits = Object.values(buckets).filter((count) => count > 1).length;
  const penalty = Math.min(45, duplicateHits * 8);
  return clamp(100 - penalty, 0, 100);
}

function extractTopJobKeywords(jobText, limit = 10) {
  const words = normalize(jobText)
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word));

  const freq = {};
  words.forEach((word) => {
    freq[word] = (freq[word] || 0) + 1;
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

function scoreRoleAlignment(resumeSkills, roleTrack) {
  const expected = ROLE_PRIORITIES[roleTrack] || ROLE_PRIORITIES.general;
  const overlap = expected.filter((item) => resumeSkills.includes(item)).length;
  return {
    score: clamp(Math.round((overlap / expected.length) * 100), 0, 100),
    overlap,
    expected: expected.length,
  };
}

function generateRecommendations(metrics) {
  const recs = [];

  if (metrics.ats < 72) {
    recs.push("Use explicit section headings: Summary, Experience, Education, Skills, Projects.");
  }
  if (metrics.relevance < 70) {
    recs.push("Mirror core job-description terms naturally in impact bullets and skills section.");
  }
  if (metrics.impact < 70) {
    recs.push("Rewrite bullets with action + task + measurable result (%, $, time, scale). ");
  }
  if (metrics.clarity < 75) {
    recs.push("Shorten long sentences and remove filler words for stronger ATS readability.");
  }
  if (metrics.keywords < 65) {
    recs.push("Add missing hard-skill keywords backed by real project or work evidence.");
  }

  if (recs.length < 5) {
    recs.push("Add one role-specific project showing architecture decisions and measurable outcomes.");
  }

  return recs.slice(0, 6);
}

function generateRiskFlags({ scores, stats, settings, redundancy, readability }) {
  const flags = [];
  const target = SENIORITY_TARGETS[settings.seniority] || SENIORITY_TARGETS.mid;

  if (stats.wordCount < target.wordMin) {
    flags.push(`Resume depth looks light for ${settings.seniority} level. Add role-specific achievements.`);
  }
  if (stats.bulletCount > 0 && stats.quantifiedBullets / stats.bulletCount < target.quantifiedRatio) {
    flags.push("Too many bullets lack measurable outcomes. Add hard metrics to strengthen credibility.");
  }
  if (scores.relevance < 60 && stats.jobSkillsTotal > 0) {
    flags.push("Low job alignment. Add matching stack keywords naturally in experience bullets.");
  }
  if (readability < 45) {
    flags.push("Readability is low. Shorten sentence length and simplify phrasing for ATS parsing.");
  }
  if (redundancy < 70) {
    flags.push("Repeated bullet phrasing detected. Vary opening verbs and outcomes.");
  }
  if (settings.strictMode && scores.ats < 75) {
    flags.push("Strict ATS mode active: heading structure and contact metadata need improvement.");
  }

  return flags.length ? flags : ["No critical risks detected. Focus on role-specific impact tuning."];
}

function generateTailoredAdditions(missingKeywords, topKeywords, settings) {
  const roleNoun = {
    engineering: "platform",
    data: "model pipeline",
    product: "product roadmap",
    design: "design system",
    marketing: "growth campaign",
    general: "cross-functional initiative",
  }[settings.roleTrack] || "cross-functional initiative";

  const picks = [...missingKeywords, ...topKeywords].slice(0, 5);
  if (!picks.length) {
    return ["Your resume already aligns well with the target role keywords."];
  }

  return picks.map(
    (keyword, idx) =>
      `Add a bullet mentioning ${keyword} in a measurable context: "Led ${roleNoun} improvement using ${keyword}, resulting in ${idx % 2 === 0 ? "28% faster delivery" : "19% better reliability"}."`
  );
}

function buildSectionCoverageMap(sections) {
  const targets = ["summary", "experience", "skills", "projects", "education", "certifications"];
  return targets.map((name) => ({
    name,
    score: sections.includes(name) ? 100 : 0,
  }));
}

function rewriteWeakBullets(bullets, jobSkills) {
  const weak = bullets
    .map(stripBullet)
    .filter((line) => line.split(/\s+/).length >= 5)
    .filter((line) => {
      const first = line.split(/\s+/)[0].toLowerCase();
      const hasMetric = /\d|%|\$|x\b|million|billion/i.test(line);
      return !ACTION_VERBS.includes(first) || !hasMetric;
    })
    .slice(0, 5);

  if (weak.length === 0) {
    return ["Your bullets are already strong. Keep adding measurable results for each major achievement."];
  }

  const roleHint = jobSkills[0] || "key product feature";
  const verbs = ["Engineered", "Optimized", "Delivered", "Scaled", "Automated", "Spearheaded"];

  return weak.map((line, index) => {
    const cleaned = line.replace(/^(worked on|helped with|responsible for)\s+/i, "");
    const metricHint = index % 2 === 0 ? "cut cycle time by 32%" : "improved reliability to 99.9%";
    return `${verbs[index % verbs.length]} ${cleaned} using ${roleHint}, and ${metricHint}.`;
  });
}

function buildSnapshot(data) {
  return [
    { label: "Resume Words", value: data.wordCount },
    { label: "Bullet Count", value: data.bulletCount },
    { label: "Quantified Bullets", value: `${data.quantifiedBullets}/${data.bulletCount || 0}` },
    { label: "Skill Overlap", value: `${data.skillOverlap}/${data.jobSkillsTotal || 0}` },
    { label: "Section Coverage", value: `${data.sectionsFound}/${data.sectionsTarget}` },
    { label: "Readability", value: data.readability },
    { label: "Redundancy", value: data.redundancy },
    { label: "Filler Hits", value: data.fillerHits },
  ];
}

function analyzeResume(resumeText, jobText, settings) {
  const normalizedResume = normalize(resumeText);
  const normalizedJob = normalize(jobText);

  const lines = splitLines(resumeText);
  const sentences = splitSentences(resumeText);
  const bullets = extractBullets(lines);
  const wordCount = normalizedResume.split(/\s+/).filter(Boolean).length;

  const contactInfo = extractContactInfo(resumeText);
  const sections = detectSections(resumeText);
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobText);
  const roleAlignment = scoreRoleAlignment(resumeSkills, settings.roleTrack);
  const topJobKeywords = extractTopJobKeywords(jobText);

  const fillerHits = FILLER_WORDS.reduce((count, phrase) => {
    const regex = new RegExp(`\\b${escapeRegex(phrase)}\\b`, "ig");
    const matches = normalizedResume.match(regex);
    return count + (matches ? matches.length : 0);
  }, 0);

  const quantifiedBullets = countQuantifiedBullets(bullets);
  const actionVerbBullets = countActionVerbBullets(bullets);

  const ats = scoreAts(sections, contactInfo, lines, wordCount);
  const relevance = scoreRelevance(resumeSkills, jobSkills, normalizedResume, normalizedJob);
  const impact = scoreImpact(bullets, quantifiedBullets, actionVerbBullets);
  const clarity = scoreClarity(sentences, fillerHits, wordCount);
  const sectionQuality = scoreSectionQuality(sections);
  const readability = readabilityScore(resumeText);
  const redundancy = redundancyScore(lines);

  const missingKeywords = jobSkills.filter((skill) => !resumeSkills.includes(skill)).slice(0, 18);
  const keywords = scoreKeywords(missingKeywords, jobSkills);

  const weights = settings.strictMode
    ? { ats: 0.34, relevance: 0.23, impact: 0.17, clarity: 0.13, keywords: 0.13 }
    : { ats: 0.25, relevance: 0.25, impact: 0.2, clarity: 0.15, keywords: 0.15 };

  let overall = clamp(
    Math.round(
      ats * weights.ats +
      relevance * weights.relevance +
      impact * weights.impact +
      clarity * weights.clarity +
      keywords * weights.keywords
    ),
    0,
    100
  );

  overall = clamp(Math.round(overall * 0.8 + sectionQuality * 0.08 + roleAlignment.score * 0.06 + readability * 0.03 + redundancy * 0.03), 0, 100);

  const recommendations = generateRecommendations({ ats, relevance, impact, clarity, keywords });
  const rewrittenBullets = rewriteWeakBullets(bullets, jobSkills);
  const riskFlags = generateRiskFlags({
    scores: { ats, relevance, impact, clarity, keywords },
    stats: {
      wordCount,
      bulletCount: bullets.length,
      quantifiedBullets,
      jobSkillsTotal: jobSkills.length,
    },
    settings,
    redundancy,
    readability,
  });
  const tailoredAdditions = generateTailoredAdditions(missingKeywords, topJobKeywords, settings);

  const atsChecklist = [
    {
      ok: Boolean(contactInfo.email && contactInfo.phone),
      text: "Contact block includes valid email and phone.",
    },
    {
      ok: sections.includes("experience"),
      text: "Experience section is present with clear heading.",
    },
    {
      ok: sections.includes("skills"),
      text: "Skills section is present and ATS-friendly.",
    },
    {
      ok: wordCount >= 280 && wordCount <= 900,
      text: "Resume length is within ATS-friendly range (280-900 words).",
    },
    {
      ok: quantifiedBullets >= Math.max(2, Math.floor(bullets.length * 0.35)),
      text: "At least 35% of bullets are quantified with measurable outcomes.",
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    settings,
    scores: { overall, ats, relevance, impact, clarity, keywords },
    stats: {
      wordCount,
      bulletCount: bullets.length,
      quantifiedBullets,
      actionVerbBullets,
      fillerHits,
      readability,
      redundancy,
      roleAlignment: roleAlignment.score,
      sectionsFound: sections.length,
      sectionsTarget: 7,
      skillOverlap: resumeSkills.filter((skill) => jobSkills.includes(skill)).length,
      jobSkillsTotal: jobSkills.length,
    },
    extracted: {
      contactInfo,
      sections,
      resumeSkills,
      jobSkills,
      missingKeywords,
      topJobKeywords,
      sectionCoverage: buildSectionCoverageMap(sections),
    },
    atsChecklist,
    riskFlags,
    tailoredAdditions,
    recommendations,
    rewrittenBullets,
  };
}

function renderReport(report) {
  const { scores, atsChecklist, riskFlags, tailoredAdditions, recommendations, rewrittenBullets, extracted, stats } = report;

  els.overallScore.textContent = scores.overall;
  const circumference = 2 * Math.PI * 60;
  const offset = circumference * (1 - scores.overall / 100);
  els.scoreRing.style.strokeDasharray = String(circumference);
  els.scoreRing.style.strokeDashoffset = String(offset);

  const metricOrder = ["ats", "relevance", "impact", "clarity", "keywords"];
  const cards = els.scoreBreakdown.querySelectorAll(".metric-card strong");
  metricOrder.forEach((metric, idx) => {
    if (cards[idx]) cards[idx].textContent = scores[metric];
  });

  els.atsChecklist.innerHTML = atsChecklist
    .map(
      (item) =>
        `<li class="${item.ok ? "check-ok" : "check-warn"}">${item.ok ? "PASS" : "FIX"} - ${item.text}</li>`
    )
    .join("");

  els.riskFlags.innerHTML = riskFlags
    .map((risk) => `<li class="check-warn">RISK - ${escapeHtml(risk)}</li>`)
    .join("");

  els.tailoredAdditions.innerHTML = tailoredAdditions
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  els.missingKeywords.innerHTML = extracted.missingKeywords.length
    ? extracted.missingKeywords.map((keyword) => `<span class="chip">${keyword}</span>`).join("")
    : `<span class="chip" style="border-color: rgba(80, 227, 164, 0.6); background: rgba(80, 227, 164, 0.15); color: #e0fff1;">No critical gaps</span>`;

  els.recommendations.innerHTML = recommendations
    .map((rec) => `<li>${escapeHtml(rec)}</li>`)
    .join("");

  els.rewrittenBullets.innerHTML = rewrittenBullets
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");

  els.snapshot.innerHTML = buildSnapshot(stats)
    .map(
      (item) =>
        `<div class="pill"><p>${escapeHtml(item.label)}</p><strong>${escapeHtml(String(item.value))}</strong></div>`
    )
    .join("");

  els.sectionCoverage.innerHTML = extracted.sectionCoverage
    .map(
      (row) =>
        `<div class="coverage-row"><div class="coverage-label"><span>${escapeHtml(row.name)}</span><strong>${row.score}%</strong></div><div class="coverage-track"><div class="coverage-fill" style="width:${row.score}%"></div></div></div>`
    )
    .join("");

  drawRadar([scores.ats, scores.relevance, scores.impact, scores.clarity, scores.keywords]);
}

function resetUI() {
  els.overallScore.textContent = "0";
  els.scoreRing.style.strokeDashoffset = "377";
  els.atsChecklist.innerHTML = "";
  els.riskFlags.innerHTML = "";
  els.missingKeywords.innerHTML = "";
  els.tailoredAdditions.innerHTML = "";
  els.sectionCoverage.innerHTML = "";
  els.recommendations.innerHTML = "";
  els.rewrittenBullets.innerHTML = "";
  els.snapshot.innerHTML = "";
  drawRadar([0, 0, 0, 0, 0]);

  const cards = els.scoreBreakdown.querySelectorAll(".metric-card strong");
  cards.forEach((card) => {
    card.textContent = "0";
  });
}

function drawRadar(values) {
  const canvas = els.radarCanvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const labels = ["ATS", "Relevance", "Impact", "Clarity", "Keywords"];
  const width = canvas.width;
  const height = canvas.height;
  const cx = width / 2;
  const cy = height / 2 + 10;
  const radius = Math.min(width, height) * 0.32;
  const levels = 5;

  ctx.clearRect(0, 0, width, height);

  for (let level = 1; level <= levels; level += 1) {
    const r = (radius / levels) * level;
    ctx.beginPath();
    for (let i = 0; i < labels.length; i += 1) {
      const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / labels.length;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = "rgba(157, 176, 194, 0.25)";
    ctx.stroke();
  }

  labels.forEach((label, i) => {
    const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / labels.length;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "rgba(157, 176, 194, 0.23)";
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (radius + 26);
    const ly = cy + Math.sin(angle) * (radius + 26);
    ctx.fillStyle = "#d7e4f3";
    ctx.font = "600 13px 'Space Grotesk'";
    ctx.textAlign = "center";
    ctx.fillText(label, lx, ly);
  });

  ctx.beginPath();
  values.forEach((value, i) => {
    const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / values.length;
    const r = (clamp(value, 0, 100) / 100) * radius;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(0, 209, 178, 0.24)";
  ctx.strokeStyle = "rgba(0, 209, 178, 0.92)";
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function tokenize(text) {
  return new Set(
    normalize(text)
      .replace(/[^a-z0-9+.#/\s-]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length >= 3)
  );
}

function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let intersection = 0;
  setA.forEach((value) => {
    if (setB.has(value)) intersection += 1;
  });
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildShareableSummary(report) {
  const { scores, extracted, recommendations, riskFlags, settings } = report;

  return [
    "CV Mint AI Resume Analysis",
    `Track: ${settings.roleTrack} | Seniority: ${settings.seniority} | Strict ATS: ${settings.strictMode ? "on" : "off"}`,
    `Overall Score: ${scores.overall}/100`,
    `ATS: ${scores.ats} | Relevance: ${scores.relevance} | Impact: ${scores.impact} | Clarity: ${scores.clarity} | Keywords: ${scores.keywords}`,
    `Missing Keywords: ${extracted.missingKeywords.join(", ") || "None"}`,
    `Risk Flags: ${riskFlags.join(" | ")}`,
    "Top Recommendations:",
    ...recommendations.map((r, i) => `${i + 1}. ${r}`),
  ].join("\n");
}

async function extractTextFromFile(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return await file.text();
  }

  if (extension === "pdf") {
    if (!window.pdfjsLib) {
      throw new Error("PDF parser unavailable in browser.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let content = "";
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
      const page = await pdf.getPage(pageNo);
      const textContent = await page.getTextContent();
      content += `${textContent.items.map((item) => item.str).join(" ")}\n`;
    }
    return content;
  }

  if (extension === "docx") {
    if (!window.mammoth) {
      throw new Error("DOCX parser unavailable in browser.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  if (extension === "doc") {
    throw new Error("Legacy .doc is not supported in-browser. Convert to .docx or .pdf.");
  }

  throw new Error("Unsupported file format.");
}

drawRadar([0, 0, 0, 0, 0]);
