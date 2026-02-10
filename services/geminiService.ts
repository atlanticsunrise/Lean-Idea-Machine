import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LeanCanvasData } from "../types";

// Schema for the Questions generation
const questionsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Three critical, short questions to clarify the business idea."
    }
  },
  required: ["questions"]
};

// Schema for the Final Plan (unchanged structure, but populated differently)
const leanCanvasSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    appName: { type: Type.STRING, description: "A catchy name for the business" },
    identity: { type: Type.STRING, description: "One sentence describing what the company does." },
    problem: { type: Type.STRING, description: "The pain point the business solves." },
    solution: { type: Type.STRING, description: "How the business solves the problem." },
    targetMarket: { type: Type.STRING, description: "Who the customers are." },
    competition: { type: Type.STRING, description: "Who else is doing this and how we are different." },
    revenueStreams: { type: Type.STRING, description: "How the business makes money." },
    marketingActivities: { type: Type.STRING, description: "How the business will get customers." },
    expenses: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "List of key cost drivers." 
    },
    teamAndRoles: { type: Type.STRING, description: "Who is running it and who they need to hire." },
    milestones: { type: Type.STRING, description: "Key goals for the immediate future." },
    viability: {
      type: Type.OBJECT,
      properties: {
        marketDemand: { type: Type.INTEGER, description: "Score 0-100" },
        feasibility: { type: Type.INTEGER, description: "Score 0-100" },
        profitability: { type: Type.INTEGER, description: "Score 0-100" },
        scalability: { type: Type.INTEGER, description: "Score 0-100" },
        innovation: { type: Type.INTEGER, description: "Score 0-100" },
      },
      required: ["marketDemand", "feasibility", "profitability", "scalability", "innovation"]
    }
  },
  required: [
    "appName", "identity", "problem", "solution", "targetMarket", 
    "competition", "revenueStreams", "marketingActivities", 
    "expenses", "teamAndRoles", "milestones", "viability"
  ],
};

const getClient = () => {
  if (!process.env.API_KEY || process.env.API_KEY.includes('your_gemini_api_key')) {
    throw new Error("Invalid API Key. Please add your actual Gemini API Key to the .env file.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Step 1: Agent analyzes idea and asks questions
export const generateClarifyingQuestions = async (idea: string): Promise<string[]> => {
  const ai = getClient();

  const prompt = `
    You are an expert startup consultant. 
    Analyze this business idea: "${idea}".
    
    Identify 3 critical gaps or ambiguities in this idea that need to be resolved to build a solid business plan.
    Generate exactly 3 short, punchy, open-ended questions that will help you understand the core mechanics, market, or unique value proposition better.
    Do not be polite. Be direct and strategic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionsSchema,
        thinkingConfig: { thinkingBudget: 1024 }
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const result = JSON.parse(text);
    return result.questions.slice(0, 3);
  } catch (error) {
    console.error("Gemini Question Generation Error:", error);
    throw error;
  }
};

// Step 2: Agent generates plan based on idea + interview
export const generateLeanPlan = async (idea: string, qaPairs: { question: string; answer: string }[]): Promise<LeanCanvasData> => {
  const ai = getClient();

  const interviewContext = qaPairs.map((qa, i) => `Q${i+1}: ${qa.question}\nA${i+1}: ${qa.answer}`).join("\n\n");

  const prompt = `
    You are LeanIdeaMachine, a structured thinking assistant.
    
    Initial Idea: "${idea}"
    
    Consultation Interview:
    ${interviewContext}
    
    Based on the Initial Idea and the Interview Answers, generate a concrete, strictly structured Lean Business Plan.
    Run a diagnostic test on the concept to generate the viability scores.
    
    Return the result as a strictly formatted JSON object matching the provided schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Upgraded to Pro for complex reasoning on the final plan
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: leanCanvasSchema,
        thinkingConfig: { thinkingBudget: 2048 } // Higher thinking budget for the final synthesis
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as LeanCanvasData;
  } catch (error) {
    console.error("Gemini Plan Generation Error:", error);
    throw error;
  }
};