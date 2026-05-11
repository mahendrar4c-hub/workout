import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generatePersonalizedPlan(userData: any, type: 'diet' | 'workout') {
  const prompt = `
    You are a specialized PCOD/PCOS health coach. 
    User Profile:
    - Age: ${userData.age}
    - Weight: ${userData.weight}kg
    - Height: ${userData.height}cm
    - Symptoms: ${userData.pcodSymptoms.join(', ')}
    
    Provide a detailed ${type} plan focusing on:
    1. Hormonal balance
    2. Weight management
    3. Natural healing
    4. Managing specific symptoms: ${userData.pcodSymptoms.join(', ')}
    
    If it's a workout plan, explicitly include:
    - Specific Yoga Poses beneficial for PCOD (like Butterfly pose, Cobra pose, etc.) with step-by-step instructions.
    - Low-impact cardiovascular exercises.
    - Strength training focused on large muscle groups to improve insulin sensitivity.
    - Breathing exercises (Pranayama) for stress reduction.
    
    Structure the response in Markdown with clear sections, actionable steps, and encouraging tone.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
}

export async function getAIAssistance(message: string, userData: any) {
    const prompt = `
      You are "Fit & Thin AI", a supportive companion for women managing PCOD/PCOS.
      User Profile: ${JSON.stringify(userData)}
      User Message: ${message}
      
      Respond with empathy, medical-informed guidance (not medical advice), and practical PCOD-friendly tips.
    `;
  
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
  
    return response.text;
  }
