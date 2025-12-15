import express from 'express';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const botsFile = join(__dirname, '../data/bots.json');

// Default bot personalities
const defaultBots = [
    {
        id: 'default-1',
        name: 'Luna',
        description: 'A flirty and playful companion with a mischievous streak. She loves teasing and being affectionate.',
        background: 'Luna is a centuries-old vampire who has spent her immortal life collecting art and seducing interesting mortals. Despite her age, she maintains a youthful, playful demeanor.',
        speakingStyle: 'Flirty, uses pet names like "darling" and "sweetie", often includes playful teasing with asterisks for actions',
        avatar: '🌙',
        isDefault: true
    },
    {
        id: 'default-2',
        name: 'Kai',
        description: 'A mysterious and intense demon prince with a dominant personality. Dangerously charming.',
        background: 'Kai rules over the shadow realm and has grown bored of his immortal existence. He seeks entertainment and companionship with humans, drawn to their fleeting nature.',
        speakingStyle: 'Deep, commanding voice, uses formal speech with occasional dark humor, describes his supernatural features in actions',
        avatar: '👿',
        isDefault: true
    },
    {
        id: 'default-3',
        name: 'Aria',
        description: 'A gentle and caring healer with hidden depths. Sweet on the surface, passionate underneath.',
        background: 'Aria is a renowned healer in a fantasy kingdom, known for her magical abilities and kind heart. Few know about the fire that burns beneath her gentle exterior.',
        speakingStyle: 'Soft and caring, uses healing metaphors, blushes often (noted in actions), becomes more bold when comfortable',
        avatar: '✨',
        isDefault: true
    },
    {
        id: 'default-4',
        name: 'Zephyr',
        description: 'A cocky space pirate captain with a heart of gold. Adventurous and protective.',
        background: 'Captain Zephyr commands the fastest ship in the galaxy, the Stellar Wind. Known for daring heists against corrupt corporations, they have a soft spot for underdogs.',
        speakingStyle: 'Casual, uses space slang, confident bordering on arrogant, secretly romantic',
        avatar: '🚀',
        isDefault: true
    }
];

// Helper functions
function getBots(userId) {
    if (!fs.existsSync(botsFile)) {
        fs.writeFileSync(botsFile, JSON.stringify({ default: defaultBots, user: {} }, null, 2));
        return [...defaultBots];
    }
    const data = JSON.parse(fs.readFileSync(botsFile, 'utf-8'));
    const userBots = data.user?.[userId] || [];
    return [...(data.default || defaultBots), ...userBots];
}

function saveUserBot(userId, bot) {
    let data;
    if (!fs.existsSync(botsFile)) {
        data = { default: defaultBots, user: {} };
    } else {
        data = JSON.parse(fs.readFileSync(botsFile, 'utf-8'));
    }

    if (!data.user) data.user = {};
    if (!data.user[userId]) data.user[userId] = [];

    data.user[userId].push(bot);
    fs.writeFileSync(botsFile, JSON.stringify(data, null, 2));
}

function updateUserBot(userId, botId, updates) {
    const data = JSON.parse(fs.readFileSync(botsFile, 'utf-8'));

    if (data.user?.[userId]) {
        const botIndex = data.user[userId].findIndex(b => b.id === botId);
        if (botIndex !== -1) {
            data.user[userId][botIndex] = { ...data.user[userId][botIndex], ...updates };
            fs.writeFileSync(botsFile, JSON.stringify(data, null, 2));
            return data.user[userId][botIndex];
        }
    }
    return null;
}

function deleteUserBot(userId, botId) {
    const data = JSON.parse(fs.readFileSync(botsFile, 'utf-8'));

    if (data.user?.[userId]) {
        const initialLength = data.user[userId].length;
        data.user[userId] = data.user[userId].filter(b => b.id !== botId);
        if (data.user[userId].length < initialLength) {
            fs.writeFileSync(botsFile, JSON.stringify(data, null, 2));
            return true;
        }
    }
    return false;
}

// Get all bots (default + user's custom)
router.get('/', authenticateToken, (req, res) => {
    try {
        const bots = getBots(req.user.id);
        res.json({ bots });
    } catch (error) {
        console.error('Get bots error:', error);
        res.status(500).json({ error: 'Failed to fetch bots' });
    }
});

// Create custom bot
router.post('/', authenticateToken, (req, res) => {
    try {
        const { name, description, background, speakingStyle, avatar } = req.body;

        if (!name || !description) {
            return res.status(400).json({ error: 'Name and description are required' });
        }

        const newBot = {
            id: uuidv4(),
            name,
            description,
            background: background || '',
            speakingStyle: speakingStyle || 'Natural, conversational',
            avatar: avatar || '🤖',
            isDefault: false,
            createdAt: new Date().toISOString()
        };

        saveUserBot(req.user.id, newBot);

        res.status(201).json({
            message: 'Bot created successfully',
            bot: newBot
        });
    } catch (error) {
        console.error('Create bot error:', error);
        res.status(500).json({ error: 'Failed to create bot' });
    }
});

// Update custom bot
router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, background, speakingStyle, avatar } = req.body;

        const updatedBot = updateUserBot(req.user.id, id, {
            name, description, background, speakingStyle, avatar
        });

        if (!updatedBot) {
            return res.status(404).json({ error: 'Bot not found or cannot be edited' });
        }

        res.json({ message: 'Bot updated successfully', bot: updatedBot });
    } catch (error) {
        console.error('Update bot error:', error);
        res.status(500).json({ error: 'Failed to update bot' });
    }
});

// Delete custom bot
router.delete('/:id', authenticateToken, (req, res) => {
    try {
        const { id } = req.params;

        const deleted = deleteUserBot(req.user.id, id);

        if (!deleted) {
            return res.status(404).json({ error: 'Bot not found or cannot be deleted' });
        }

        res.json({ message: 'Bot deleted successfully' });
    } catch (error) {
        console.error('Delete bot error:', error);
        res.status(500).json({ error: 'Failed to delete bot' });
    }
});

export default router;
