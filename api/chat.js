export default async function handler(req, res) {
    try {
        // Allow only POST requests
        if (req.method !== "POST") {
            return res.status(405).json({
                error: "Only POST requests are allowed",
            });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "OPENROUTER_API_KEY is not configured",
            });
        }

        const prompt = req.body?.prompt;

        if (!prompt) {
            return res.status(400).json({
                error: "Prompt is required",
            });
        }

        const response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "deepseek/deepseek-chat",
                    messages: [
                        {
                            role: "user",
                            content: prompt,
                        },
                    ],
                }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data,
            });
        }

        return res.status(200).json({
            response: data.choices?.[0]?.message?.content || "No response generated",
        });
    } catch (error) {
        console.error("Chat API Error:", error);

        return res.status(500).json({
            error: error.message,
        });
    }
}