const axios = require("axios");

async function analyzeImage(latitude, longitude) {
    try {
        const response = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: "You are an AI assistant for a cattle alert application."
                    },
                    {
                        role: "user",
                        content: `
A cattle has been reported.

Latitude: ${latitude}
Longitude: ${longitude}

Generate:
1. A safety alert.
2. A possible traffic risk.
3. A precaution for nearby drivers.

Keep the response under 80 words.
`
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        return response.data.choices[0].message.content;

    } catch (err) {
        console.log("AI Error:");
        console.log(err.response?.data || err.message);
        return "AI analysis failed.";
    }
}

module.exports = { analyzeImage };