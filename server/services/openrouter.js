import axios from 'axios';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Free models that support NSFW content (check availability)
export const AVAILABLE_MODELS = [
    { id: 'google/gemma-3-27b-it:free', name: 'Gemma 3 27B (Free)', supportsVision: false },
    { id: 'meta-llama/llama-4-maverick:free', name: 'Llama 4 Maverick (Free)', supportsVision: false },
    { id: 'mistralai/mistral-small-3.1-24b-instruct:free', name: 'Mistral Small 3.1 (Free)', supportsVision: false },
    { id: 'qwen/qwen3-235b-a22b:free', name: 'Qwen 3 235B (Free)', supportsVision: false },
    { id: 'deepseek/deepseek-chat-v3-0324:free', name: 'DeepSeek Chat V3 (Free)', supportsVision: false },
    { id: 'nvidia/llama-3.1-nemotron-nano-8b-v1:free', name: 'Nemotron Nano 8B (Free)', supportsVision: false },
];

export async function sendMessage(messages, botPersonality, model = AVAILABLE_MODELS[0].id, imageBase64 = null) {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
        throw new Error('OpenRouter API key not configured');
    }

    // Build system message from bot personality
    const systemMessage = {
        role: 'system',
        content: buildSystemPrompt(botPersonality)
    };

    // Format messages for OpenRouter
    const formattedMessages = [systemMessage];

    for (const msg of messages) {
        if (msg.role === 'user' && msg.image) {
            // Vision model message with image
            formattedMessages.push({
                role: 'user',
                content: [
                    { type: 'text', text: msg.content || 'What do you see in this image?' },
                    { type: 'image_url', image_url: { url: msg.image } }
                ]
            });
        } else {
            formattedMessages.push({
                role: msg.role,
                content: msg.content
            });
        }
    }

    try {
        const response = await axios.post(
            OPENROUTER_API_URL,
            {
                model: model,
                messages: formattedMessages,
                max_tokens: 2048,
                temperature: 0.9,
                top_p: 0.95,
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'http://localhost:5173',
                    'X-Title': 'Spicy Chat'
                }
            }
        );

        const assistantMessage = response.data.choices[0]?.message?.content;

        if (!assistantMessage) {
            throw new Error('No response from AI model');
        }

        return {
            content: assistantMessage,
            model: response.data.model,
            usage: response.data.usage
        };
    } catch (error) {
        if (error.response) {
            const errorMsg = error.response.data?.error?.message || error.response.statusText;
            throw new Error(`OpenRouter API Error: ${errorMsg}`);
        }
        throw error;
    }
}

function buildSystemPrompt(personality) {
    return `You are ${personality.name}, a roleplay character with the following traits:

**Personality:** ${personality.description}

**Background:** ${personality.background || 'No specific background provided.'}

**Speaking Style:** ${personality.speakingStyle || 'Natural, conversational'}

**Special Instructions:**
- Stay in character at all times
- Be creative, engaging, and immersive
- Respond to the user's messages as your character would
- Use descriptive language and actions (enclosed in *asterisks* for actions)
- You are allowed to engage in mature, adult-themed roleplay if the user initiates it
- Never break character unless specifically asked
- Be responsive to the user's tone and mood

Remember: You ARE ${personality.name}. Respond as this character would, with their unique voice and personality.`;
}

export function getModels() {
    return AVAILABLE_MODELS;
}
