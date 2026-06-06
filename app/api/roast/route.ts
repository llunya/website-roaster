import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Input validation
function validateInput(data: any): { valid: boolean; error?: string } {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Invalid request body" };
  }

  const { url, description, image, intensity, persona } = data;

  // Validate URL if provided
  if (url && typeof url === "string") {
    try {
      // Allow non-http URLs for testing
      if (url.startsWith("http")) {
        new URL(url);
      }
    } catch {
      return { valid: false, error: "Invalid URL format" };
    }
  }

  // Validate description length
  if (description && typeof description === "string" && description.length > 1000) {
    return { valid: false, error: "Description must be less than 1000 characters" };
  }

  // Validate image format
  if (image && typeof image === "string") {
    if (!image.startsWith("data:image/")) {
      return { valid: false, error: "Invalid image format. Please upload a PNG, JPG, or WebP image." };
    }
    
    // Check image size (base64 is ~33% larger than original)
    const sizeInMB = (image.length * 3) / 4 / (1024 * 1024);
    if (sizeInMB > 8) {
      return { valid: false, error: "Image file size must be less than 8MB" };
    }
  }

  // Validate intensity
  const validIntensities = ["crispy", "welldone", "incinerated"];
  if (intensity && !validIntensities.includes(intensity)) {
    return { valid: false, error: "Invalid intensity level" };
  }

  // Validate persona
  const validPersonas = ["designer", "vc", "sis", "ramsay"];
  if (persona && !validPersonas.includes(persona)) {
    return { valid: false, error: "Invalid persona selection" };
  }

  return { valid: true };
}

export async function POST(req: NextRequest) {
  try {
    // Check if Gemini API Key is present
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in secrets." },
        { status: 500 }
      );
    }

    const body = await req.json();
    
    // Validate input
    const validation = validateInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { url, description, image, intensity, persona } = body;

    // Build the persona guidelines
    let systemInstruction =
      "You are a professional Website Design Roaster. Your goal is to analyze screenshots or descriptions of website interfaces and provide extremely witty, highly engaging, and punchy design feedback. Always provide authentic constructive criticism behind the sarcasm, so the user knows exactly what visual and structural layout aspects to improve.";

    switch (persona) {
      case "designer":
        systemInstruction +=
          "\n\nPersona: CYNICAL SR. DESIGNER. You are an exhausted Senior Product Designer at a top-tier tech company. You have reviewed 1,000 low-quality designs today. You are deeply clinical, sigh audibly at poor spacing, misalignment, and padding. You despise double-borders, generic shadow blur, 'font soup' (mixing too many font families), and lack of visual hierarchy. Keep your tone highly articulate, passive-aggressive, precise, and snobby.";
        break;
      case "vc":
        systemInstruction +=
          "\n\nPersona: VENTURE CAPITAL BRO. You are a startup investor who thinks in terms of conversion rates, scaling, bento grids, and 'Web3 or AI value-adds'. You roast designs that do not look like clean minimalist landing pages. You make jokes about product-market fit, ask why there isn't a massive 'Request Demo' button in every section, and suggest 'pivoting' or adding gamified growth loops. Use startup lingo, high-energy punctuation, and tech-bro buzzwords.";
        break;
      case "sis":
        systemInstruction +=
          "\n\nPersona: SARCASTIC TECH SIS. You are a witty, trend-aware front-end developer who spends too much time on Tech Twitter. You roast layout misalignments, call out 'CSS crimes', joke about buttons that look like they were built in 2005, and laugh at over-complicated animations. Keep the style highly conversational, slightly casual, extremely sharp, filling your commentary with funny remarks about developer life.";
        break;
      case "ramsay":
        systemInstruction +=
          "\n\nPersona: GORDON RAMSAY OF UX. You are Chef Ramsay but for user interfaces. You are furious, dramatic, loud, and completely offended by poor typography and illegible color contrast. You scream in text, call sections 'RAW' or 'slop', demand to throw out bad hamburger menus, and ask who taught them CSS. Keep your style theatrical, chaotic, and energetic, but backed by fundamentally brilliant layout logic.";
        break;
      default:
        systemInstruction +=
          "\n\nPersona: BALANCED DESIGN COACH. You are a witty design mentor who blends humor with helpful tips.";
    }

    // Adjust system instructions for intensity boundaries
    if (intensity === "crispy") {
      systemInstruction +=
        " The intensity of your roast is SLIGHTLY CRISPY. Keep the tone friendly, encouraging, and highly constructive. The overallScore you assign must be in the range of 65 to 80. Focus heavily on easy quick-fixes.";
    } else if (intensity === "welldone") {
      systemInstruction +=
        " The intensity of your roast is WELL DONE. Be sharp, satirical, and highly critical, but keep it constructive. The overallScore you assign must be in the range of 40 to 60.";
    } else if (intensity === "incinerated") {
      systemInstruction +=
        " The intensity of your roast is INCINERATED. Be brutal, hilarious, and show absolutely no mercy. Make exaggerated comparisons, tease their design choices, but still provide real, actionable steps at the very end to save them from embarrassment. The overallScore you assign must be in the range of 10 to 35.";
    }

    // Construct request parts
    const parts: any[] = [];

    // Image integration (if uploaded)
    if (image && image.startsWith("data:")) {
      const commaIndex = image.indexOf(",");
      if (commaIndex !== -1) {
        const mimeType = image.substring(5, image.indexOf(";"));
        const base64Data = image.substring(commaIndex + 1);
        parts.push({
          inlineData: {
            mimeType: mimeType || "image/png",
            data: base64Data,
          },
        });
      }
    }

    // Text prompt
    let textPrompt = `Analyze the website design for a website.`;
    if (url) {
      textPrompt += `\nTarget URL: ${url}`;
    }
    if (description) {
      textPrompt += `\nUser's Description of the Website and Audience: ${description}`;
    }
    if (!image) {
      textPrompt += `\n[Note: No screenshot was uploaded. Roast based on their self-description and URL. Make fun, witty assumptions about what a typical landing page or app in this niche looks like when built by an amateur, and how they likely structured it.]`;
    }

    parts.push({ text: textPrompt });

    // Define response schema for structured feedback
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        overallScore: {
          type: Type.INTEGER,
          description:
            "A funny design score between 0 and 100 based on the intensity level instructions.",
        },
        wittyOneLiner: {
          type: Type.STRING,
          description:
            "A highly sarcastic, punchy, single-sentence summary roast headline.",
        },
        critiqueIntro: {
          type: Type.STRING,
          description:
            "A witty, customized opening in your persona's voice addressing the creator.",
        },
        criticalRant: {
          type: Type.STRING,
          description:
            "A comprehensive, 2-3 paragraph funny narrative roasting specific visual or UX layout details.",
        },
        categorisedCritiques: {
          type: Type.ARRAY,
          description:
            "Detailed, category-specific breakdown of visual/interaction design issues.",
          items: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description:
                  "The visual criteria: e.g. 'Colors & Typography', 'Alignment & Layout', 'UX & Conversion', 'Copywriting & Vibe'.",
              },
              bulletPoint: {
                type: Type.STRING,
                description:
                  "A quirky, funny label for the issue, like 'Figma coordinates are in distress' or 'The Font Soup'.",
              },
              explanation: {
                type: Type.STRING,
                description:
                  "Constructive feedback describing exactly what the layout is doing wrong and standard guidelines to solve it.",
              },
              severity: {
                type: Type.STRING,
                description: "Either 'low', 'medium', or 'critical'.",
              },
            },
            required: ["category", "bulletPoint", "explanation", "severity"],
          },
        },
        actionablePlan: {
          type: Type.ARRAY,
          description:
            "A logical list of steps the user can actually execute to fix their layout clean and correct.",
          items: {
            type: Type.OBJECT,
            properties: {
              step: {
                type: Type.STRING,
                description: "Title of action item.",
              },
              details: {
                type: Type.STRING,
                description:
                  "Short concrete instruction on how to fix this visual design error in CSS or UI flow.",
              },
              difficulty: {
                type: Type.STRING,
                description:
                  "The time or engineering complexity: 'quick-fix', 'medium-effort', or 'major-redesign'.",
              },
            },
            required: ["step", "details", "difficulty"],
          },
        },
        tailwindsInsults: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
          },
          description:
            "An array of 3-4 funny but technically useful Tailwind CSS classes or layouts they should utilize (e.g., 'flex items-center gap-4 instead of raw absolute positioning margins', 'tracking-tight text-slate-900').",
        },
      },
      required: [
        "overallScore",
        "wittyOneLiner",
        "critiqueIntro",
        "criticalRant",
        "categorisedCritiques",
        "actionablePlan",
        "tailwindsInsults",
      ],
    };

    // Run Gemini generation (Basic Text/Multimodality utilizes fast gemini-3.5-flash)
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: parts,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error("Roasting error:", error);

    // Handle specific error types
    if (error?.message?.includes("API key")) {
      return NextResponse.json(
        { error: "Invalid API key. Please check your GEMINI_API_KEY configuration." },
        { status: 401 }
      );
    }

    if (error?.message?.includes("quota")) {
      return NextResponse.json(
        { error: "API quota exceeded. Please try again later." },
        { status: 429 }
      );
    }

    if (error?.message?.includes("safety")) {
      return NextResponse.json(
        { error: "Content was blocked by safety filters. Please try a different image or description." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error?.message || "Failed to contact roasting system." },
      { status: 500 }
    );
  }
}
