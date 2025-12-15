# AI NSFW Roleplay Chat Application

A full-stack web application for personal AI chat with custom bot personalities, powered by OpenRouter's free API.

## 🚀 Features

- 🤖 **Natural Conversations**: Powered by free OpenRouter API models
- 🎭 **Custom Bot Personalities**: Create and switch between different AI characters
- 🖼️ **Image Support**: Send images with vision-capable models
- 💬 **Real-time Chat**: Smooth chat interface with typing indicators
- 📱 **Mobile Responsive**: Works on all devices
- 🎨 **Modern UI**: Glassmorphism design with dark theme
- 🔐 **Authentication**: JWT-based user accounts

## 📋 Prerequisites

- Node.js 18+ installed
- OpenRouter API key (free): [Get one here](https://openrouter.ai/keys)

## 🛠️ Installation

### 1. Clone and Setup

```bash
# Navigate to server directory
cd server

# Copy environment file and add your API key
copy .env.example .env

# Install server dependencies
npm install
```

Edit `server/.env` and add your OpenRouter API key:
```
OPENROUTER_API_KEY=your_actual_api_key_here
JWT_SECRET=any_random_secret_string
```

```bash
# Navigate to client directory
cd ../client

# Install client dependencies
npm install
```

### 2. Start the Application

**Terminal 1 - Start Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Start Client:**
```bash
cd client
npm run dev
```

### 3. Open in Browser

Visit: [http://localhost:5173](http://localhost:5173)

## 🎮 Usage

1. **Register/Login**: Create an account to save your chats
2. **Choose a Character**: Select from pre-made bots or create your own
3. **Start Chatting**: Type messages or upload images
4. **Switch Models**: Use the sidebar to change AI models

## 📁 Project Structure

```
├── server/                 # Backend (Node.js + Express)
│   ├── routes/            # API endpoints
│   ├── services/          # OpenRouter integration
│   ├── middleware/        # JWT authentication
│   └── data/              # JSON file storage
│
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/         # Login, Register, Chat
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # Auth state management
│   │   └── services/      # API client
│   └── public/
```

## 🤖 Available Free Models

- Hermes 3 405B
- Llama 3.2 11B Vision (supports images)
- Gemma 2 9B
- Mistral 7B
- Zephyr 7B
- OpenChat 7B

## 🚀 Deployment

### Vercel (Recommended for Frontend)
1. Push to GitHub
2. Connect to Vercel
3. Set build command: `cd client && npm install && npm run build`
4. Set output directory: `client/dist`

### Railway (Recommended for Backend)
1. Connect GitHub repo
2. Set root directory to `/server`
3. Add environment variables in Railway dashboard

## ⚠️ Notes

- Free OpenRouter models have rate limits
- Chat history is stored in local JSON files
- For production, consider using a database

## 📄 License

MIT
