import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Controller to fetch personalized sustainability recommendations from Gemini.
 * Uses a robust, dynamic rule-based generator as a fallback if the Gemini API Key is unconfigured or fails.
 */
export async function getSustainabilityAdvice(req, res) {
  const { stats, goals, question } = req.body;

  if (!stats) {
    return res.status(400).json({ error: 'Missing carbon statistics profile in request body.' });
  }

  const prompt = `
    You are EcoTrack's AI Sustainability Advisor. You help users understand and reduce their carbon footprint, and provide helpful answers to their sustainability questions.
    Here is the user's carbon footprint profile:
    - Monthly Footprint: ${stats.monthlyTotal || 0} kg CO2
    - Weekly Footprint: ${stats.weeklyTotal || 0} kg CO2
    - Annual Estimated Footprint: ${stats.annualEstimate || 0} kg CO2
    - Sustainability Score: ${stats.sustainabilityScore || 0}/100
    - Category breakdown:
      * Transportation: ${stats.breakdown?.transportation || 0} kg CO2
      * Energy: ${stats.breakdown?.energy || 0} kg CO2
      * Water: ${stats.breakdown?.water || 0} kg CO2
      * Food: ${stats.breakdown?.food || 0} kg CO2
      * Waste: ${stats.breakdown?.waste || 0} kg CO2
    
    Active Goals:
    ${JSON.stringify(goals || [])}

    ${question ? `The user has asked a custom question/message: "${question}". Address this message specifically, friendly, and thoroughly. Keep their carbon stats in context but focus on answering the user directly rather than just repeating their metrics.` : ''}

    Provide a concise, engaging, and professional response in JSON format.
    The response must match the following JSON schema:
    {
      "summary": "A friendly, conversational, and direct response to the user's question, addressing their concerns thoroughly. Use their carbon stats as context to personalize the answer, but do not force a robotic repeating of their footprint overview unless they specifically ask for it. Speak naturally and helpful.",
      "tips": [
        { "category": "Transportation | Energy | Water | Food | Waste", "text": "Specific actionable recommendation related to the query or stats", "impact": "Estimated CO2 reduction in kg/month" }
      ],
      "goals": [
        { "category": "Transportation | Energy | Water | Food | Waste", "text": "Suggested new monthly goal target", "impact": "Potential monthly savings" }
      ],
      "encouragement": "A motivating concluding statement."
    }
  `;

  // Fallback check if API key is not present
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY') {
    return res.json(generateLocalMockAdvice(stats, question));
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const text = result.response.text();
    const parsedData = JSON.parse(text);
    return res.json(parsedData);
  } catch (error) {
    console.warn('Gemini API call failed, providing high-quality local rules-based recommendations:', error.message);
    return res.json(generateLocalMockAdvice(stats, question));
  }
}

/**
 * Fallback rules-based recommendation generator
 */
function generateLocalMockAdvice(stats, question = '') {
  const breakdown = stats.breakdown || { transportation: 0, energy: 0, water: 0, food: 0, waste: 0 };
  const total = stats.monthlyTotal || 0;
  
  // Find highest category
  const highestCategory = Object.entries(breakdown).reduce(
    (max, [cat, val]) => (val > max[1] ? [cat, val] : max),
    ['transportation', 0]
  )[0];

  const pct = total > 0 ? Math.round((breakdown[highestCategory] || 0) / total * 100) : 0;

  const tips = [];
  const suggestedGoals = [];

  // Transportation Tips
  if (breakdown.transportation > 40) {
    tips.push({
      category: 'Transportation',
      text: 'Consider swapping 2-3 drive commutes per week with walking, cycling, or public transport. Over 60% of short-distance car rides can be easily substituted.',
      impact: 'Estimated 25 kg CO2 reduction/month'
    });
  } else {
    tips.push({
      category: 'Transportation',
      text: 'Keep choosing low-carbon travel alternatives. Encouraging friends or colleagues to share commutes is a great next step.',
      impact: 'Spread awareness, high community impact'
    });
  }

  // Energy Tips
  if (breakdown.energy > 50) {
    tips.push({
      category: 'Energy',
      text: 'Standby power from unplugged chargers and screens consumes passive power. Use smart power strips to shut off dormant devices completely.',
      impact: 'Estimated 15 kg CO2 reduction/month'
    });
    suggestedGoals.push({
      category: 'Energy',
      text: 'Lower thermostat setting by 1-2 degrees during winter or raise it in summer.',
      impact: 'Estimated 12 kg CO2 reduction/month'
    });
  }

  // Food Tips
  if (breakdown.food > 30) {
    tips.push({
      category: 'Food',
      text: 'Replace non-vegetarian ingredients with plant-based protein (beans, tofu, lentils) for two meals a week. Food accounts for a major share of life cycle emissions.',
      impact: 'Estimated 20 kg CO2 reduction/month'
    });
    suggestedGoals.push({
      category: 'Food',
      text: 'Maintain at least 4 vegetarian meals per week.',
      impact: 'Estimated 10 kg CO2 reduction/month'
    });
  } else {
    tips.push({
      category: 'Food',
      text: 'You are doing great with your sustainable dietary choices! Reducing food waste is another powerful way to lower agricultural footprint.',
      impact: 'Estimated 8 kg CO2 reduction/month'
    });
  }

  // Waste & Water suggested goals if empty
  if (suggestedGoals.length < 2) {
    suggestedGoals.push({
      category: 'Waste',
      text: 'Implement a zero single-use plastics rule for groceries and lunches.',
      impact: 'Estimated 6 kg CO2 reduction/month'
    });
    suggestedGoals.push({
      category: 'Water',
      text: 'Limit showers to 5 minutes or install a water-efficient showerhead.',
      impact: 'Estimated 5 kg CO2 reduction/month'
    });
  }

  let summary = '';
  if (question) {
    const q = question.toLowerCase().trim();
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('greetings')) {
      summary = `Hello! I'm your EcoTrack AI Sustainability Advisor. I'm here to help you analyze your carbon footprint, set sustainability goals, and provide tips on green travel, diet, home energy, waste reduction, and water saving. How can I help you today?`;
    } else if (q.includes('who are you') || q.includes('tell about you') || q.includes('about you') || q.includes('what are you') || q.includes('what can you do') || q.includes('your name') || q.includes('help')) {
      summary = `I am the EcoTrack AI Sustainability Advisor, a virtual assistant trained to guide you on your journey toward a carbon-neutral lifestyle. You can ask me how to optimize your home energy, reduce transit emissions, switch to sustainable foods, improve recycling, or understand your carbon metrics.`;
    } else if (q.includes('how are you')) {
      summary = `I'm doing great, thank you for asking! I am ready to help you explore ways to reduce your environmental impact. How is your green week going?`;
    } else if (q.includes('food') || q.includes('diet') || q.includes('meat') || q.includes('vegetarian') || q.includes('vegan') || q.includes('eat')) {
      summary = `Food and agriculture account for over 25% of global greenhouse gas emissions. Swapping out red meat (beef, lamb) for chicken or plant-based proteins like lentils, tofu, and beans can cut your diet's carbon footprint in half. Also, reducing food waste is one of the most effective personal actions against climate change.`;
    } else if (q.includes('travel') || q.includes('car') || q.includes('transport') || q.includes('fly') || q.includes('transit') || q.includes('drive') || q.includes('train')) {
      summary = `Transportation is typically a major driver of personal emissions. You can lower this by taking public transit, carpooling, walking, or biking for shorter trips. For long-distance travel, trains are far more eco-friendly than flying or driving alone.`;
    } else if (q.includes('energy') || q.includes('electricity') || q.includes('solar') || q.includes('power') || q.includes('light') || q.includes('heating') || q.includes('ac')) {
      summary = `To lower home energy emissions, you can switch to LED lighting, adjust your thermostat by 1-2 degrees (cooler in winter, warmer in summer), and unplug unused electronics to stop standby power draw. Choosing a renewable energy tariff or installing solar panels can reduce your electrical footprint to zero.`;
    } else if (q.includes('waste') || q.includes('recycle') || q.includes('compost') || q.includes('plastic') || q.includes('trash')) {
      summary = `Reducing waste starts with refusing single-use plastics and opting for reusable items. Recycling properly prevents raw materials extraction, while composting food scraps prevents them from rotting in landfills, where they produce methane (a greenhouse gas much more potent than CO2).`;
    } else if (q.includes('water') || q.includes('shower') || q.includes('consumption') || q.includes('rain')) {
      summary = `Water conservation helps save energy used to pump, treat, and heat water. You can reduce consumption by taking shorter showers (under 5 minutes), installing low-flow aerators on faucets, fixing leaks promptly, and turning off the tap while brushing your teeth.`;
    } else if (q.includes('score') || q.includes('footprint') || q.includes('stat') || q.includes('report') || q.includes('metric') || q.includes('highest')) {
      summary = `Your current monthly carbon footprint is ${total} kg CO2, resulting in a Sustainability Score of ${stats.sustainabilityScore || 0}/100. Your primary source of emissions is ${highestCategory}, which represents ${pct}% of your total. Reducing activities in this category will improve your score most rapidly.`;
    } else if (q.includes('goal') || q.includes('target') || q.includes('achievement') || q.includes('badge')) {
      summary = `Setting goals is a great way to build sustainable habits. In EcoTrack, you can set monthly emission reduction targets for different categories. When you meet these goals, you earn eco badges and increase your streak!`;
    } else {
      summary = `I'm sorry, I'm not sure how to answer that. I am trained specifically as an eco-sustainability assistant, so I can only help you with topics like green travel, diet, energy conservation, recycling, or water saving. Could you please rephrase your query?`;
    }
  } else {
    summary = `Your carbon footprint is ${total} kg CO2 this month, giving you an Eco Score of ${stats.sustainabilityScore || 0}/100. Your primary driver is ${highestCategory.charAt(0).toUpperCase() + highestCategory.slice(1)} which accounts for ${pct}% of your total.`;
  }

  return {
    summary,
    tips: tips.slice(0, 3),
    goals: suggestedGoals.slice(0, 2),
    encouragement: 'Great effort on tracking your carbon footprint. Consistently monitoring your habits is the key to creating long-term, sustainable impact!'
  };
}
