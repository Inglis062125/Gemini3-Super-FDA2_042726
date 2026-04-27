import { GoogleGenAI } from "@google/genai";
import { MedicalEntity } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async extractEntities(
    text: string,
    modelName: string = 'gemini-3-flash-preview',
    customPrompt: string = '',
    signal?: AbortSignal
  ): Promise<MedicalEntity[]> {
    const prompt = `
      You are a Medical Device Regulatory Expert.
      Analyze the provided document text and extract EXACTLY 50 key regulatory parameters or technical specifications for a 510(k) submission.
      
      SOURCE DOCUMENT:
      ${text.slice(0, 30000)}

      ${customPrompt ? `ADDITIONAL USER DIRECTIVE: ${customPrompt}` : ''}

      Return a JSON array of EXACTLY 50 objects with the following schema:
      [
        {
          "name": "Parameter Name (e.g., DSC Accuracy, ICC, Bias)",
          "value": "The specific value found (e.g., 0.84, 98%)",
          "context": "Short text explanation from the document"
        }
      ]

      Focus on performance metrics, stability scores, clinical data, indications for use, and technological characteristics.
      If 50 unique parameters are hard to find, extract sub-parameters or detailed specifications to reach the count.
      ONLY return valid JSON. Do not include markdown formatting.
    `;

    try {
      const result = await this.ai.models.generateContent({
        model: modelName || "gemini-3-flash-preview",
        contents: prompt,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json",
        }
      });

      const responseText = result.text;
      if (!responseText) throw new Error("Empty response from AI");
      return JSON.parse(responseText.trim());
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Extraction aborted');
        return [];
      }
      console.error('Extraction failed:', error);
      return [];
    }
  }

  async generateSummary(doc: string, json: any, template: string, skill: string, modelName: string, language: string, customPrompt: string, signal?: AbortSignal) {
    const systemInstruction = `You are a Senior Regulatory Reviewer for the FDA/TFDA. 
    Your task is to create an EXTREMELY COMPREHENSIVE 510(k) review report (3000-4000 words).
    
    ${skill ? `ADOPT THE FOLLOWING SPECIALIZED SKILL SET & GUIDELINES:\n${skill}\n` : ''}

    STRICT SOURCE ANCHORING:
    - ALL technical data, performance metrics (DSC, ICC), and claims MUST be derived directly from the provided Source Document Text or JSON Dataset.
    - If a value is not in the source, do NOT invent it. Instead, flag it as a "Missing critical parameter" in the Regulatory Deficiency Log.
    - The report MUST be very long and detailed to meet the 3000-4000 word requirement. Expand significantly on regulatory implications and context of the provided data.
    
    MANDATORY SOURCE INTEGRATION:
    - You MUST use the raw text provided from Step 1 (Source Document).
    - You MUST integrate all data from Step 3 (JSON Dataset).
    
    REPORT STRUCTURE:
    1. EXHAUSTIVE Introduction: Background, clinical intent, and market context.
    2. DETAILED Device Description: Hardware, software components, and architecture.
    3. COMPARATIVE Indications for Use: Word-for-word comparison with predicate.
    4. GRANULAR Technological Characteristics: Every parameter from the JSON dataset contextualized.
    5. COMPREHENSIVE Substantial Equivalence: 500+ words of legal and technical justification.
    6. EXTENSIVE Performance Testing: Bench, software, cybersecurity, and biocompatibility.
    7. CLINICAL EVIDENCE DEEP DIVE: Detailed analysis of clinical trials (DSC, ICC, sensitivity, specificity).
    8. 5 HIGH-FIDELITY MARKDOWN TABLES:
       - Technical Specifications Table.
       - Competitive/Predicate Comparison Matrix.
       - Performance Metrics Summary.
       - Risk Mitigation & Hazard Analysis.
       - Regulatory Deficiency Log.
    9. CONCLUSION: Clear recommendation for clearance or deficiencies.
    10. 20 COMPREHENSIVE FOLLOW-UP QUESTIONS: Deep technical and clinical queries.
    
    REQUIREMENTS:
    - Language: ${language}.
    - Tone: Highly formal, technical, regulatory.
    - Contextual Usage: Don't just list data; explain its regulatory significance.
    
    User Additional Directives: ${customPrompt}`;

    const prompt = `
    REPORT TEMPLATE (Follow the structure but expand 10x):
    ${template}
    
    STEP 1 - SOURCE DOCUMENT TEXT:
    ${doc}
    
    STEP 3 - STANDARDIZED JSON DATASET (Integrate every entry):
    ${JSON.stringify(json, null, 2)}
    
    Please start the 3000-4000 word report now:`;

    try {
      const result = await this.ai.models.generateContent({
        model: modelName || "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      return result.text || "";
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('LLM Generation Interrupted');
      }
      console.error("Gemini Error:", error);
      throw error;
    }
  }

  async applyMagic(feature: string, currentContent: string, modelName: string) {
    const systemInstruction = `You are an AI Magic assistant for MedReg-AI. 
    Feature: ${feature}.
    Modify the provided markdown content based on this magic feature.
    Keep the core regulatory facts but enhance the ${feature} aspect.`;

    try {
      const result = await this.ai.models.generateContent({
        model: modelName || "gemini-3-flash-preview",
        contents: currentContent,
        config: { 
          systemInstruction,
          temperature: 0.7
        }
      });
      return result.text || "";
    } catch (error) {
      console.error("Magic Error:", error);
      throw error;
    }
  }

  async standardizeJSON(text: string, modelName: string = 'gemini-3-flash-preview') {
    const prompt = `You are a JSON standardization expert. 
    The user provided raw text that was intended to be a JSON dataset for medical regulatory review.
    Convert/Fix this text into a VALID and STANDARDIZED JSON array of objects.
    Each object MUST have these fields: "name", "value", "context".
    
    RAW TEXT:
    ${text}
    
    Output ONLY the raw JSON string without markdown blocks.`;

    try {
      const result = await this.ai.models.generateContent({
        model: modelName || "gemini-3-flash-preview",
        contents: prompt,
      });
      
      let cleaned = (result.text || "").trim();
      if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
      if (cleaned.startsWith('```')) cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
      
      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Standardization Error:", error);
      throw error;
    }
  }
}
