import { useState } from 'react';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import api from '../services/api';

export default function BotSelector({ bots, selectedBot, onSelectBot, onBotsChange }) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingBot, setEditingBot] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        background: '',
        speakingStyle: '',
        avatar: '🤖'
    });

    const emojis = ['🤖', '😈', '😇', '🧛', '🧚', '🐱', '🐺', '🦊', '🌸', '⭐', '🔮', '👑', '🎭', '💀', '🌙', '🔥', '❤️', '💜'];

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingBot) {
                await api.put(`/bots/${editingBot.id}`, formData);
            } else {
                await api.post('/bots', formData);
            }
            onBotsChange();
            resetForm();
        } catch (error) {
            console.error('Failed to save bot:', error);
        }
    };

    const handleDelete = async (botId) => {
        if (!confirm('Are you sure you want to delete this bot?')) return;

        try {
            await api.delete(`/bots/${botId}`);
            onBotsChange();
        } catch (error) {
            console.error('Failed to delete bot:', error);
        }
    };

    const resetForm = () => {
        setFormData({ name: '', description: '', background: '', speakingStyle: '', avatar: '🤖' });
        setShowCreateModal(false);
        setEditingBot(null);
    };

    const openEditModal = (bot) => {
        setFormData({
            name: bot.name,
            description: bot.description,
            background: bot.background || '',
            speakingStyle: bot.speakingStyle || '',
            avatar: bot.avatar
        });
        setEditingBot(bot);
        setShowCreateModal(true);
    };

    return (
        <div className="p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Characters</h3>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Create new character"
                >
                    <Plus className="w-4 h-4 text-primary-400" />
                </button>
            </div>

            <div className="space-y-2">
                {bots.map(bot => (
                    <div
                        key={bot.id}
                        className={`sidebar-item group ${selectedBot?.id === bot.id ? 'active' : ''}`}
                        onClick={() => onSelectBot(bot)}
                    >
                        <div className="text-2xl">{bot.avatar}</div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{bot.name}</p>
                            <p className="text-xs text-gray-400 truncate">{bot.description}</p>
                        </div>

                        {!bot.isDefault && (
                            <div className="hidden group-hover:flex items-center gap-1">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        openEditModal(bot);
                                    }}
                                    className="p-1 hover:bg-white/20 rounded"
                                >
                                    <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(bot.id);
                                    }}
                                    className="p-1 hover:bg-red-500/20 text-red-400 rounded"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md max-h-[90vh] overflow-y-auto animate-scale-in">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">
                                {editingBot ? 'Edit Character' : 'Create Character'}
                            </h3>
                            <button onClick={resetForm} className="p-2 hover:bg-white/10 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Avatar selector */}
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Avatar</label>
                                <div className="flex flex-wrap gap-2">
                                    {emojis.map(emoji => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, avatar: emoji }))}
                                            className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${formData.avatar === emoji
                                                    ? 'bg-primary-500/30 border-2 border-primary-500'
                                                    : 'bg-white/5 hover:bg-white/10'
                                                }`}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    className="glass-input"
                                    placeholder="e.g., Luna"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Description *</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    className="glass-input resize-none"
                                    rows={2}
                                    placeholder="Brief personality description..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Background Story</label>
                                <textarea
                                    value={formData.background}
                                    onChange={(e) => setFormData(prev => ({ ...prev, background: e.target.value }))}
                                    className="glass-input resize-none"
                                    rows={3}
                                    placeholder="Character's history and lore..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Speaking Style</label>
                                <input
                                    type="text"
                                    value={formData.speakingStyle}
                                    onChange={(e) => setFormData(prev => ({ ...prev, speakingStyle: e.target.value }))}
                                    className="glass-input"
                                    placeholder="e.g., Flirty, uses pet names..."
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={resetForm} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                                    <Check className="w-4 h-4" />
                                    {editingBot ? 'Save' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
