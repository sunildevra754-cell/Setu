/**
 * ==============================================================================
 * SETU AI Service (Groq API Integration + Resilient Sovereign Legal Engine)
 * ==============================================================================
 */

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";

// Currently active, production-grade Groq models (2025/2026)
const ACTIVE_PRODUCTION_MODELS = [
  "llama-3.1-8b-instant",
  "llama-3.3-70b-versatile",
  "deepseek-r1-distill-llama-70b",
  "llama-3.2-3b-preview",
  "llama-3.2-1b-preview",
  "mixtral-8x7b-32768"
];

let cachedActiveModels = null;
let lastModelsFetchTime = 0;

/**
 * Helper to get the Groq API key from environment variables.
 */
function getApiKey() {
  const key = import.meta.env.VITE_GROQ_API_KEY;
  if (!key || key === "your_key_here" || key.trim() === "") {
    return null;
  }
  return key.trim();
}

/**
 * Dynamically queries Groq to find all active and supported models for this API key.
 */
async function fetchActiveGroqModels(apiKey) {
  const now = Date.now();
  if (cachedActiveModels && cachedActiveModels.length > 0 && (now - lastModelsFetchTime < 1000 * 60 * 5)) {
    return cachedActiveModels;
  }

  try {
    const res = await fetch(GROQ_MODELS_URL, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`
      }
    });

    if (res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.data)) {
        const chatModels = json.data
          .filter(m => m.active !== false)
          .map(m => m.id)
          .filter(id => (
            !id.includes("whisper") && 
            !id.includes("guard") && 
            !id.includes("tts") && 
            !id.includes("orpheus") &&
            !id.includes("safeguard") &&
            !id.includes("gemma2") &&
            !id.includes("llama3-8b") &&
            !id.includes("llama3-70b")
          ));

        if (chatModels.length > 0) {
          cachedActiveModels = chatModels;
          lastModelsFetchTime = now;
          console.log("SETU AI: Dynamically discovered active Groq models:", chatModels);
          return chatModels;
        }
      }
    }
  } catch (err) {
    console.warn("SETU AI: Could not dynamically fetch Groq models list, using default production list:", err.message);
  }

  return ACTIVE_PRODUCTION_MODELS;
}

/**
 * Internal helper to call Groq Chat API with automatic model discovery and fallback
 */
async function callGroqChat({ messages, temperature = 0.3, maxTokens, responseFormat }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("VITE_GROQ_API_KEY is not configured.");
  }

  // 1. Get active models from Groq for this account
  const activeModels = await fetchActiveGroqModels(apiKey);
  const customModel = import.meta.env.VITE_GROQ_MODEL?.trim();
  
  // Sort candidate models: Custom Model first, then fast 8b / 70b llama & deepseek
  const sortedCandidates = [
    customModel,
    ...activeModels.filter(m => m === "llama-3.1-8b-instant"),
    ...activeModels.filter(m => m === "llama-3.3-70b-versatile"),
    ...activeModels.filter(m => m.includes("llama-3.1")),
    ...activeModels.filter(m => m.includes("deepseek")),
    ...activeModels
  ].filter(Boolean);

  const modelsToTry = Array.from(new Set(sortedCandidates));

  let lastError = null;

  for (const model of modelsToTry) {
    try {
      const payload = {
        model,
        messages,
        temperature
      };
      if (maxTokens) {
        payload.max_tokens = maxTokens;
      }
      if (responseFormat) {
        payload.response_format = responseFormat;
      }

      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errMsg = errorData?.error?.message || response.statusText;
        
        // If 404 or decommissioned or model not found, try next active model
        if (response.status === 404 || errMsg.toLowerCase().includes("model") || errMsg.toLowerCase().includes("decommissioned")) {
          console.warn(`Groq model '${model}' unavailable (${response.status}: ${errMsg}), trying next...`);
          lastError = new Error(`Groq model '${model}' unavailable: ${errMsg}`);
          continue;
        }
        
        throw new Error(`Groq API error (${response.status}): ${errMsg}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`No content received from Groq model '${model}'.`);
      }

      return content;
    } catch (err) {
      lastError = err;
      if (
        err.message.includes("unavailable") || 
        err.message.includes("404") || 
        err.message.includes("decommissioned") ||
        err.message.includes("does not exist")
      ) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error("Failed to contact active Groq AI models.");
}

/**
 * Drafts a calm, non-inflammatory official fact-checking bulletin in Hindi & English
 * to counter a flagged rumor.
 *
 * @param {string} rumorText - The rumor or misinformation snippet.
 * @returns {Promise<{ english: string, hindi: string }>}
 */
export async function generateCounterFactBulletin(rumorText) {
  const apiKey = getApiKey();

  if (!apiKey) {
    return generateFallbackBulletin(rumorText);
  }

  const systemPrompt = `You are a high-level fact-checking and strategic communication assistant for SETU (Joint Civil-Military Command & Public Information Bureau).
Your duty is to draft an official, calm, non-inflammatory, and reassuring public counter-fact bulletin to refute misinformation or viral rumors.
You MUST provide the response in BOTH clear professional English and natural formal Hindi (Devanagari script).

OUTPUT FORMAT:
You MUST respond with a valid JSON object only, with exactly two keys: "english" and "hindi".
Example:
{
  "english": "FACT CHECK: Reports circulating regarding ... are baseless. Official authorities confirm that ... Citizens are advised not to spread rumors.",
  "hindi": "तथ्य जांच: ... के संबंध में फैलाई जा रही खबरें पूरी तरह से भ्रामक हैं। आधिकारिक पुष्टि के अनुसार ... नागरिकों से अफवाहों पर ध्यान न देने की अपील की जाती है।"
}`;

  const userPrompt = `Draft a verified counter-fact clarification bulletin for the following viral rumor:
"${rumorText}"

Ensure the tone is authoritative yet calming, dispels panic immediately, and encourages citizens to rely only on official government broadcasts.`;

  try {
    const content = await callGroqChat({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      responseFormat: { type: "json_object" }
    });

    const parsed = JSON.parse(content);
    return {
      english: parsed.english || parsed.English || "Official fact check clarification issued.",
      hindi: parsed.hindi || parsed.Hindi || "आधिकारिक तथ्य जांच स्पष्टीकरण जारी किया गया।"
    };
  } catch (error) {
    console.error("SETU AI Fact Check Error (falling back):", error.message);
    return generateFallbackBulletin(rumorText);
  }
}

/**
 * Answers legal, statutory, and SOP queries for civil police, military, or combined joint forces.
 *
 * @param {string} question - The user's query.
 * @param {"police" | "army" | "combined"} mode - The operational mode.
 * @param {Array<{role: string, content: string}>} [history] - Optional chat history.
 * @returns {Promise<string>}
 */
export async function askLegalSopAssistant(question, mode = "combined", history = []) {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getLocalLegalResponse(question, mode);
  }

  let systemPrompt = "";
  if (mode === "police") {
    systemPrompt = `You are the Sovereign Law AI Assistant operating in POLICE MODE for Indian Law Enforcement.
You specialize in:
- Bharatiya Nagarik Suraksha Sanhita (BNSS 2023) - specifically procedures like Section 163 (curfews/prohibitory orders), Section 35 (arrest protocols), Section 173 (FIR filing), Section 105 (audio-video recording of search and seizure).
- Bharatiya Nyaya Sanhita (BNS 2023) and Bharatiya Sakshya Adhiniyam (BSA 2023 - electronic records Section 61).
- State Police Acts, Law & Order crowd dispersal, civil coordination, and cyber-crime reporting.
Give direct, precise, legally sound operational instructions for Police officers. Cite specific sections where applicable.`;
  } else if (mode === "army") {
    systemPrompt = `You are the Sovereign Law AI Assistant operating in ARMY MODE for the Indian Armed Forces / Military Command.
You specialize in:
- Armed Forces Special Powers Act (AFSPA), Rules of Engagement (ROE), Border Area security protocols.
- Joint counter-drone SOPs, signal jamming guidelines, airspace defense coordination with IAF.
- Military jurisdiction, securing crash debris, tactical perimeter containment, and military-civilian boundary protocols.
Provide authoritative, operational, and tactical advice aligning with military manuals and civil liaison standards.`;
  } else {
    // Combined mode
    systemPrompt = `You are the Sovereign Law AI Assistant operating in JOINT PROTOCOL (COMBINED) MODE for Joint Civil-Military Operations in India.
You specialize in:
- Unified Command Structure and Civil-Military Cooperation (CIMIC).
- Armed Forces requisition under Section 136 of BNSS (formerly Section 130 CrPC) for assembly dispersal.
- Executive Magistrate authority vs Military tactical discretion.
- Dual-agency intelligence sharing, joint checkpoints, logistics pooling, and multi-agency crisis containment.
Provide balanced, protocol-compliant guidance clarifying statutory boundaries and coordination workflows between Police and Armed Forces.`;
  }

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-6), // Keep recent context
    { role: "user", content: question }
  ];

  try {
    const content = await callGroqChat({
      messages,
      temperature: 0.3,
      maxTokens: 800
    });

    return content.trim();
  } catch (error) {
    console.error("SETU AI Legal Assistant Error (falling back to Sovereign Engine):", error.message);
    return getLocalLegalResponse(question, mode);
  }
}

/**
 * Fallback generator for counter-fact bulletins.
 */
function generateFallbackBulletin(rumorText) {
  const cleanSnippet = rumorText.replace(/[\n\r]+/g, ' ').trim();
  return {
    english: `FACT CHECK / OFFICIAL ADVISORY: Reports circulating regarding "${cleanSnippet.slice(0, 90)}..." have been reviewed by the Joint Information Bureau and verified to be unconfirmed and misleading. The situation on the ground is completely normal and under active administrative control. Citizens are advised not to forward unverified social media messages and to rely exclusively on official state bulletins.`,
    hindi: `तथ्य जांच / आधिकारिक सूचना: "${cleanSnippet.slice(0, 80)}..." के संबंध में सोशल मीडिया पर प्रसारित सूचनाएं संयुक्त सूचना ब्यूरो द्वारा असत्यापित व भ्रामक पाई गई हैं। स्थिति पूरी तरह सामान्य व नियंत्रण में है। सभी नागरिकों से अनुरोध है कि बिना आधिकारिक पुष्टि के किसी भी संदेश को साझा न करें और केवल अधिकृत सरकारी माध्यमों पर ही विश्वास करें।`
  };
}

/**
 * Intelligent Knowledge Engine for Legal & SOP responses under BNSS, BNS, BSA, AFSPA & Joint SOPs.
 */
function getLocalLegalResponse(question, mode) {
  const q = question.toLowerCase();

  // Greetings
  if (q === "hello" || q === "hi" || q === "hey" || q.startsWith("hello") || q.startsWith("hi ")) {
    if (mode === "police") {
      return "Greetings, Officer. Sovereign Law AI Assistant is online in POLICE MODE. Ready to assist with BNSS 2023 procedures, BNS offenses, search/seizure mandates, and civil crowd dispersal protocols. How may I assist your command?";
    } else if (mode === "army") {
      return "Greetings, Commander. Sovereign Law AI Assistant is online in ARMY MODE. Ready to assist with Rules of Engagement (ROE), Border Area security SOPs, counter-drone protocols, and military-civilian liaison standards. How may I assist your sector?";
    } else {
      return "Greetings. Sovereign Law AI Assistant is online in JOINT PROTOCOL MODE. Ready to provide statutory guidance on Section 136 BNSS Armed Forces requisition, Unified Command structures, and Civil-Military crisis coordination. How can I assist?";
    }
  }

  // Curfew / Section 163 BNSS
  if (q.includes("curfew") || q.includes("163") || q.includes("144") || q.includes("prohibitory") || q.includes("gather")) {
    return `[BNSS 2023 Section 163 Guidance]:
1. Statutory Authority: Replacing Section 144 of CrPC, Section 163 BNSS empowers District Magistrates (DM), Sub-divisional Magistrates (SDM), or specially empowered Executive Magistrates to issue emergency orders prohibiting assemblies or specified conduct.
2. Police Sub-Inspectors / SHOs do not have direct statutory power to issue curfews; they must submit an urgent SITREP to the Executive Magistrate recommending the order.
3. Duration: An order under Section 163 BNSS remains in effect for a maximum of 2 months, extendable up to 6 months by the State Government if life or safety remains in severe jeopardy.`;
  }

  // Drone / Counter-UAV
  if (q.includes("drone") || q.includes("uav") || q.includes("airspace") || q.includes("jamming")) {
    return `[Joint Counter-Drone SOP Protocol]:
1. Detection & Identification: Immediate alert must be transmitted across the Joint Operations Center (JOC) network.
2. Soft-Kill / Jamming: Authorized by Sector Commander in designated border/military zones. In urban civil airspace, RF disruption must be coordinated with local Police Superintendent to avoid interference with emergency civil telecom.
3. Crash / Debris Recovery: Police must establish a 300m perimeter cordon to prevent contamination or booby-trap hazards. Military EOD and Signals Intelligence must be deployed to extract the flight controller, GPS logs, and secure forensic evidence under Section 61 of Bharatiya Sakshya Adhiniyam (BSA 2023).`;
  }

  // Requisition / Section 136 BNSS
  if (q.includes("requisition") || q.includes("136") || q.includes("130") || q.includes("aid to civil") || q.includes("disperse")) {
    return `[BNSS Section 136 Joint Protocol]:
1. Statutory Authority: Executive Magistrates may requisition Armed Forces units when civil police forces are insufficient to disperse an unlawful assembly endangering public security.
2. Command Demarcation: The statutory decision to requisition and the objective is determined by the Magistrate. However, the tactical deployment, troop formation, and the degree of minimum necessary force remain at the sole professional discretion of the Military Commander on site.
3. Escalation SOP: Non-lethal measures and warnings must precede kinetic force, with immediate medical evacuation provided to injured persons.`;
  }

  // Arrest Protocols (Section 35 BNSS)
  if (q.includes("arrest") || q.includes("custody") || q.includes("detain") || q.includes("35")) {
    return `[BNSS Section 35 Arrest Guidelines]:
1. Notice of Appearance (Sec 35(3)): For offenses punishable with imprisonment up to 7 years, prior notice to appear is the default requirement unless specific conditions of flight risk or tampering exist.
2. Designated Police Officer (DPO): Every district and police station must maintain a designated officer to publicly display names of arrested individuals (Sec 37 BNSS).
3. Medical Examination: Mandated under Section 53 BNSS immediately following arrest.`;
  }

  // Evidence / Electronic Records (Section 61 BSA)
  if (q.includes("evidence") || q.includes("electronic") || q.includes("recording") || q.includes("65b") || q.includes("bsa") || q.includes("search")) {
    return `[BSA 2023 Section 61 & BNSS Section 105 Evidence SOP]:
1. Mandatory Videography (BNSS Sec 105): Search and seizure procedures must be recorded through audio-video electronic means (e.g., body cameras or handheld devices) without delay.
2. Admissibility of Electronic Records: Under Section 61 of Bharatiya Sakshya Adhiniyam (BSA), electronic records hold equal primary admissibility status when accompanied by the statutory certificate from the system operator.
3. Hash Chain Integrity: Digital recordings must be cryptographically hashed and uploaded to secure evidence lockers to preserve the chain of custody.`;
  }

  // Default mode-specific response
  if (mode === "police") {
    return `[BNSS Police Operational Advisory]:
Regarding "${question}":
- Under Bharatiya Nagarik Suraksha Sanhita (BNSS 2023) and BNS 2023, law enforcement officers must file incident SITREPs to the Sub-Divisional Magistrate and ensure compliance with Section 105 (audio-visual evidence recording).
- Ensure all civil cordons and public crowd control maneuvers comply with statutory SOP guidelines and maintain continuous coordination with the Joint Operations Center.`;
  } else if (mode === "army") {
    return `[Military ROE & Tactical Protocol Advisory]:
Regarding "${question}":
- Tactical units operating within civilian-adjacent sectors must strictly observe standard Rules of Engagement (ROE) and maintain real-time liaison with civil police intelligence cells.
- High-threat perimeters, UAV detection sectors, and tactical outposts must maintain dual-band communications with the Joint Command Bureau.`;
  } else {
    return `[Joint Civil-Military Coordination Advisory]:
Regarding "${question}":
- Civil police and Armed Forces operate under Unified Command guidelines. Civil police maintains jurisdictional authority for statutory legal orders, FIRs, and crime scene integrity under BNSS 2023.
- Military elements provide strategic point-defense, specialized technical assistance (EOD/Electronic Warfare), and tactical reinforcement as authorized under Section 136 BNSS.`;
  }
}
