const Groq = require('groq-sdk');

let groq;

async function getWeatherSummary(weatherData) {
    if (!process.env.GROQ_API_KEY) {
        console.warn('GROQ_API_KEY is missing.');
        return "AI Summary unavailable (Missing API Key).";
    }

    if (!groq) {
        groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });
    }

    try {
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are a weather assistant. Respond in JSON format with two fields: "summary" (a natural language weather summary, max 2 sentences) and "keywords" (a concise 2-3 word string describing the visual vibe for video search, e.g., "Paris morning sunny", "Tokyo night rain", "New York sunset").'
                },
                {
                    role: 'user',
                    content: `Analyze this weather data: ${JSON.stringify(weatherData)}`
                }
            ],
            model: 'llama-3.3-70b-versatile',
            response_format: { type: 'json_object' }
        });

        const content = completion.choices[0]?.message?.content;
        return JSON.parse(content);
    } catch (error) {
        console.error('Groq API Error:', error);
        return { summary: "Sorry, I couldn't generate a summary.", keywords: "weather sky" };
    }
}

module.exports = { getWeatherSummary };
