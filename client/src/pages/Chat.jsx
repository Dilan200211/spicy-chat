import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BotSelector from '../components/BotSelector';
import ChatMessage from '../components/ChatMessage';
import ImageUpload from '../components/ImageUpload';
import {
    Send,
    Image as ImageIcon,
    Menu,
    X,
    LogOut,
    Trash2,
    Cpu,
    Settings
} from 'lucide-react';

export default function Chat() {
    const { user, logout } = useAuth();
    const [bots, setBots] = useState([]);
    const [selectedBot, setSelectedBot] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [showModelSelect, setShowModelSelect] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Fetch bots on mount
    useEffect(() => {
        fetchBots();
        fetchModels();
    }, []);

    // Fetch chat history when bot changes
    useEffect(() => {
        if (selectedBot) {
            fetchChatHistory(selectedBot.id);
        }
    }, [selectedBot]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchBots = async () => {
        try {
            const response = await api.get('/bots');
            setBots(response.data.bots);
            if (response.data.bots.length > 0 && !selectedBot) {
                setSelectedBot(response.data.bots[0]);
            }
        } catch (error) {
            console.error('Failed to fetch bots:', error);
        }
    };

    const fetchModels = async () => {
        try {
            const response = await api.get('/chat/models');
            setModels(response.data.models);
            if (response.data.models.length > 0) {
                setSelectedModel(response.data.models[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch models:', error);
        }
    };

    const fetchChatHistory = async (botId) => {
        try {
            const response = await api.get(`/chat/history/${botId}`);
            setMessages(response.data.messages);
        } catch (error) {
            console.error('Failed to fetch chat history:', error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!inputMessage.trim() && !selectedImage) || !selectedBot || loading) return;

        const userMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: inputMessage,
            image: selectedImage,
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setSelectedImage(null);
        setLoading(true);

        try {
            const response = await api.post('/chat/message', {
                botId: selectedBot.id,
                message: inputMessage,
                image: selectedImage,
                model: selectedModel
            });

            setMessages(prev => [...prev, response.data.message]);
        } catch (error) {
            console.error('Failed to send message:', error);
            // Show error message in chat
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'assistant',
                content: `⚠️ Error: ${error.response?.data?.error || 'Failed to get response. Please check your API key.'}`,
                timestamp: new Date().toISOString(),
                isError: true
            }]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    const handleClearChat = async () => {
        if (!selectedBot) return;

        try {
            await api.delete(`/chat/history/${selectedBot.id}`);
            setMessages([]);
        } catch (error) {
            console.error('Failed to clear chat:', error);
        }
    };

    const handleImageSelect = (base64) => {
        setSelectedImage(base64);
    };

    return (
        <div className="h-screen flex overflow-hidden relative z-10">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed lg:relative inset-y-0 left-0 z-30
        w-80 glass border-r border-white/10
        transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                <div className="flex flex-col h-full">
                    {/* Sidebar header */}
                    <div className="p-4 border-b border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                                <span className="text-xl">🔥</span>
                            </div>
                            <div>
                                <h1 className="font-bold gradient-text">Spicy Chat</h1>
                                <p className="text-xs text-gray-400">@{user?.username}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Bot selector */}
                    <div className="flex-1 overflow-y-auto">
                        <BotSelector
                            bots={bots}
                            selectedBot={selectedBot}
                            onSelectBot={(bot) => {
                                setSelectedBot(bot);
                                setSidebarOpen(false);
                            }}
                            onBotsChange={fetchBots}
                        />
                    </div>

                    {/* Sidebar footer */}
                    <div className="p-4 border-t border-white/10 space-y-2">
                        <button
                            onClick={() => setShowModelSelect(!showModelSelect)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-colors text-left"
                        >
                            <Cpu className="w-5 h-5 text-primary-400" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">AI Model</p>
                                <p className="text-xs text-gray-400 truncate">
                                    {models.find(m => m.id === selectedModel)?.name || 'Select model'}
                                </p>
                            </div>
                        </button>

                        {showModelSelect && (
                            <div className="glass rounded-xl p-2 space-y-1 animate-fade-in">
                                {models.map(model => (
                                    <button
                                        key={model.id}
                                        onClick={() => {
                                            setSelectedModel(model.id);
                                            setShowModelSelect(false);
                                        }}
                                        className={`w-full text-left p-2 rounded-lg text-sm transition-colors ${selectedModel === model.id
                                                ? 'bg-primary-500/20 text-primary-300'
                                                : 'hover:bg-white/10'
                                            }`}
                                    >
                                        {model.name}
                                        {model.supportsVision && (
                                            <span className="ml-2 text-xs text-green-400">📷</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        <button
                            onClick={logout}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/20 text-red-400 transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main chat area */}
            <main className="flex-1 flex flex-col min-w-0">
                {/* Chat header */}
                <header className="glass border-b border-white/10 p-4 flex items-center gap-4">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <Menu className="w-5 h-5" />
                    </button>

                    {selectedBot && (
                        <>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-600/20 flex items-center justify-center text-2xl border border-white/10">
                                {selectedBot.avatar}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="font-semibold truncate">{selectedBot.name}</h2>
                                <p className="text-sm text-gray-400 truncate">{selectedBot.description}</p>
                            </div>
                            <button
                                onClick={handleClearChat}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-red-400"
                                title="Clear chat"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </>
                    )}
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && selectedBot && (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8">
                            <div className="text-6xl mb-4">{selectedBot.avatar}</div>
                            <h3 className="text-xl font-semibold mb-2">{selectedBot.name}</h3>
                            <p className="text-gray-400 max-w-md">{selectedBot.description}</p>
                            <p className="text-sm text-gray-500 mt-4">Send a message to start the conversation!</p>
                        </div>
                    )}

                    {messages.map((message) => (
                        <ChatMessage key={message.id} message={message} botAvatar={selectedBot?.avatar} />
                    ))}

                    {loading && (
                        <div className="message-bot flex items-center gap-3">
                            <div className="text-2xl">{selectedBot?.avatar}</div>
                            <div className="flex gap-1">
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Image preview */}
                {selectedImage && (
                    <div className="px-4 py-2 border-t border-white/10">
                        <div className="relative inline-block">
                            <img
                                src={selectedImage}
                                alt="Selected"
                                className="h-20 rounded-lg object-cover"
                            />
                            <button
                                onClick={() => setSelectedImage(null)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Input area */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10">
                    <div className="flex items-end gap-3">
                        <ImageUpload onImageSelect={handleImageSelect}>
                            <button
                                type="button"
                                className="p-3 glass rounded-xl hover:bg-white/10 transition-colors"
                                title="Attach image"
                            >
                                <ImageIcon className="w-5 h-5 text-gray-400" />
                            </button>
                        </ImageUpload>

                        <div className="flex-1">
                            <textarea
                                ref={inputRef}
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage(e);
                                    }
                                }}
                                placeholder={`Message ${selectedBot?.name || 'bot'}...`}
                                className="glass-input resize-none min-h-[52px] max-h-32"
                                rows={1}
                                disabled={!selectedBot || loading}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={(!inputMessage.trim() && !selectedImage) || !selectedBot || loading}
                            className="btn-primary p-3"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
