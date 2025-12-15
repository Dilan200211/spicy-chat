export default function ChatMessage({ message, botAvatar }) {
    const isUser = message.role === 'user';
    const timestamp = new Date(message.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    // Format message content with actions (text between asterisks)
    const formatContent = (content) => {
        if (!content) return null;

        // Split by asterisks for action formatting
        const parts = content.split(/(\*[^*]+\*)/g);

        return parts.map((part, index) => {
            if (part.startsWith('*') && part.endsWith('*')) {
                // Action text - italic and slightly different color
                return (
                    <em key={index} className="text-purple-300 not-italic">
                        {part}
                    </em>
                );
            }
            // Regular text - preserve line breaks
            return part.split('\n').map((line, lineIndex, array) => (
                <span key={`${index}-${lineIndex}`}>
                    {line}
                    {lineIndex < array.length - 1 && <br />}
                </span>
            ));
        });
    };

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            <div className={isUser ? 'message-user' : 'message-bot'}>
                {!isUser && (
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{botAvatar}</span>
                        <span className="text-xs text-gray-400">{timestamp}</span>
                    </div>
                )}

                {/* Image preview */}
                {message.image && (
                    <div className="mb-3">
                        <img
                            src={message.image}
                            alt="Shared image"
                            className="max-w-full rounded-lg max-h-64 object-contain"
                        />
                    </div>
                )}

                {/* Message content */}
                <div className={`text-sm leading-relaxed ${message.isError ? 'text-red-300' : ''}`}>
                    {formatContent(message.content)}
                </div>

                {/* User message timestamp */}
                {isUser && (
                    <div className="text-right mt-2">
                        <span className="text-xs text-white/60">{timestamp}</span>
                    </div>
                )}

                {/* Model info for bot messages */}
                {!isUser && message.model && (
                    <div className="mt-2 pt-2 border-t border-white/10">
                        <span className="text-xs text-gray-500">{message.model}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
