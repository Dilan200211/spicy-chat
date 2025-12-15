import express from 'express';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authenticateToken } from '../middleware/auth.js';
import { sendMessage, getModels } from '../services/openrouter.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const chatsDir = join(__dirname, '../data/chats');

// Ensure chats directory exists
if (!fs.existsSync(chatsDir)) {
    fs.mkdirSync(chatsDir, { recursive: true });
}

// Helper functions
function getChatHistoryPath(userId, botId) {
    const userChatsDir = join(chatsDir, userId);
    if (!fs.existsSync(userChatsDir)) {
        fs.mkdirSync(userChatsDir, { recursive: true });
    }
    return join(userChatsDir, `${botId}.json`);
}

function getChatHistory(userId, botId) {
    const filePath = getChatHistoryPath(userId, botId);
    if (!fs.existsSync(filePath)) {
        return [];
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function saveChatHistory(userId, botId, messages) {
    const filePath = getChatHistoryPath(userId, botId);
    fs.writeFileSync(filePath, JSON.stringify(messages, null, 2));
}

function getBotById(botId) {
    const botsFile = join(__dirname, '../data/bots.json');
    if (!fs.existsSync(botsFile)) {
        return null;
    }
    const data = JSON.parse(fs.readFileSync(botsFile, 'utf-8'));

    // Check default bots
    const defaultBot = data.default?.find(b => b.id === botId);
    if (defaultBot) return defaultBot;

    // Check user bots
    for (const userId in data.user || {}) {
        const userBot = data.user[userId].find(b => b.id === botId);
        if (userBot) return userBot;
    }

    return null;
}

// Get available models
router.get('/models', authenticateToken, (req, res) => {
    res.json({ models: getModels() });
});

// Get chat history
router.get('/history/:botId', authenticateToken, (req, res) => {
    try {
        const { botId } = req.params;
        const messages = getChatHistory(req.user.id, botId);
        res.json({ messages });
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: 'Failed to fetch chat history' });
    }
});

// Send message
router.post('/message', authenticateToken, async (req, res) => {
    try {
        const { botId, message, image, model } = req.body;

        if (!botId) {
            return res.status(400).json({ error: 'Bot ID is required' });
        }

        if (!message && !image) {
            return res.status(400).json({ error: 'Message or image is required' });
        }

        const bot = getBotById(botId);
        if (!bot) {
            return res.status(404).json({ error: 'Bot not found' });
        }

        // Get existing chat history
        const history = getChatHistory(req.user.id, botId);

        // Add user message to history
        const userMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: message || '',
            image: image || null,
            timestamp: new Date().toISOString()
        };
        history.push(userMessage);

        // Prepare messages for API (limit context to last 20 messages)
        const contextMessages = history.slice(-20).map(msg => ({
            role: msg.role,
            content: msg.content,
            image: msg.image
        }));

        // Send to OpenRouter
        const response = await sendMessage(contextMessages, bot, model);

        // Add assistant response to history
        const assistantMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: response.content,
            timestamp: new Date().toISOString(),
            model: response.model
        };
        history.push(assistantMessage);

        // Save updated history
        saveChatHistory(req.user.id, botId, history);

        res.json({
            message: assistantMessage,
            usage: response.usage
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: error.message || 'Failed to send message' });
    }
});

// Clear chat history
router.delete('/history/:botId', authenticateToken, (req, res) => {
    try {
        const { botId } = req.params;
        const filePath = getChatHistoryPath(req.user.id, botId);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.json({ message: 'Chat history cleared' });
    } catch (error) {
        console.error('Clear history error:', error);
        res.status(500).json({ error: 'Failed to clear chat history' });
    }
});

export default router;
