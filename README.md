# 🚀 SkillBridge — Learn, Teach & Grow Together

SkillBridge is a peer-to-peer skill exchange platform where people can connect, share their knowledge, learn new skills, and grow together.

The idea is simple: **Everyone knows something, and everyone wants to learn something.**

SkillBridge helps users find people with complementary skills, exchange knowledge, communicate in real time, schedule learning sessions, and get assistance from an integrated AI assistant — all through one platform.

---

## ✨ Features

### 👤 User Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.

### 🧑‍💻 User Profiles
- Create and update user profiles.
- Add personal bio.
- Add skills you can teach.
- Add skills you want to learn.
- Track profile completion.

### 🔍 Explore & Skill Matching
- Discover other users.
- Find people based on their skills.
- View matching skills.
- Identify reciprocal learning opportunities.
- Send skill exchange requests.

### 🔄 Skill Exchange Requests
- Send exchange requests to other users.
- View sent and received requests.
- Accept or reject requests.
- Track request status.
- Connect with users for mutual learning.

### 💬 Real-Time Chat
- Chat with accepted exchange partners.
- Send messages instantly using Socket.IO.
- Receive real-time message updates.
- Edit your own messages within 5 minutes.
- Delete your own messages.
- View previous conversations.

### 📅 Learning Sessions
- Propose learning sessions.
- Confirm scheduled sessions.
- Reschedule sessions.
- Cancel sessions.
- Choose online or in-person sessions.
- Add meeting details.

### 🔔 Notifications
- In-app notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Push notifications using Expo Notifications.
- Automatic session reminders 30 minutes before confirmed sessions.

### 🤖 SkillBridge AI Assistant

SkillBridge includes a locally powered AI assistant to help users learn, understand concepts, solve problems, and improve their skills.

**AI Technology:**
- Qwen 3.5 4B language model.
- Ollama for running the AI model locally.
- Node.js backend integration with Ollama.
- Separate AI assistant chat interface.
- Create new AI conversations.
- Save and reopen previous AI conversations.
- Maintain conversation context using recent messages.
- AI assistance for programming, studies, career guidance, and general questions.

**How It Works:**

1. The user sends a question from the SkillBridge mobile application.
2. The backend receives the authenticated request.
3. The backend sends the conversation context to Ollama.
4. Qwen 3.5 4B generates the response.
5. The backend stores the user message and AI response in MongoDB Atlas.
6. The generated response is displayed in the mobile application.

**Important:** SkillBridge AI currently runs locally on the developer's PC through Ollama. The PC must be running Ollama and the SkillBridge backend for the AI assistant to work. The AI model itself is not bundled inside the Android APK.

---

## 🛠️ Tech Stack

### Frontend — Mobile Application
- React Native
- Expo SDK 58
- TypeScript
- Expo Router
- Socket.IO Client
- Expo SecureStore
- Expo Notifications

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs

### AI Integration
- Ollama
- Qwen 3.5 4B
- Local AI inference
- REST API integration

### Database & Cloud Services
- MongoDB Atlas
- Expo Application Services (EAS)

### Development Tools
- Git
- GitHub
- VS Code
- npm

---

## 🏗️ AI Architecture

```text
SkillBridge Mobile App
        |
        | HTTP Request
        v
Node.js + Express Backend
        |
        | Local API Request
        v
Ollama
        |
        v
Qwen 3.5 4B AI Model
        |
        | Generated Response
        v
Node.js Backend
        |
        +------> MongoDB Atlas
        |
        v
SkillBridge Mobile App
```

MongoDB Atlas stores AI conversation history, while Qwen generates the actual responses.

---

## 📁 Project Structure

```text
SkillBridge/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │
│   │   ├── controllers/
│   │   │   ├── aiController.ts
│   │   │   ├── authController.ts
│   │   │   ├── chatController.ts
│   │   │   ├── exchangeRequestController.ts
│   │   │   ├── notificationController.ts
│   │   │   ├── profileController.ts
│   │   │   ├── sessionController.ts
│   │   │   └── userController.ts
│   │   │
│   │   ├── middleware/
│   │   │   └── authMiddleware.ts
│   │   │
│   │   ├── models/
│   │   │   ├── AIConversation.ts
│   │   │   ├── AIMessage.ts
│   │   │   └── ...
│   │   │
│   │   ├── routes/
│   │   │   ├── aiRoutes.ts
│   │   │   └── ...
│   │   │
│   │   ├── services/
│   │   │   └── aiService.ts
│   │   │
│   │   ├── server.ts
│   │   └── socket.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/
│   ├── src/
│   │   ├── app/
│   │   │   ├── chat/
│   │   │   │   └── [chatId].tsx
│   │   │   │
│   │   │   ├── index.tsx
│   │   │   ├── explore.tsx
│   │   │   ├── profile.tsx
│   │   │   ├── requests.tsx
│   │   │   ├── chats.tsx
│   │   │   └── ai.tsx
│   │   │
│   │   ├── components/
│   │   │   └── SkillBridgeNav.tsx
│   │   │
│   │   ├── constants/
│   │   ├── hooks/
│   │   └── lib/
│   │       └── api.ts
│   │
│   ├── assets/
│   ├── app.json
│   └── package.json
│
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas account
- Ollama
- Git
- Expo Go (for mobile development)

### 1. Clone the Repository

```bash
git clone https://github.com/NazilMathakiya/SkillBridge.git

cd SkillBridge
```

### 2. Setup the Backend

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret

OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:4b
```

Start the backend:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

### 3. Setup the AI Model

Install Ollama and download the Qwen model:

```bash
ollama pull qwen3.5:4b
```

Verify the model installation:

```bash
ollama list
```

Make sure Ollama is running while using the AI assistant.

### 4. Setup the Mobile Application

Open another terminal:

```bash
cd mobile

npm install
```

Create a `.env` file inside the mobile directory:

```env
EXPO_PUBLIC_API_URL=http://YOUR_PC_LAN_IP:5000/api
```

Replace `YOUR_PC_LAN_IP` with your computer's local network IP address.

Start Expo:

```bash
npx expo start --lan
```

Scan the QR code using Expo Go on your Android device.

**Note:** For local network testing, your mobile device and PC should be connected to the same network.

---

## 🔌 AI API Endpoints

All AI endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai` | Get AI conversations |
| POST | `/api/ai` | Create a new conversation |
| GET | `/api/ai/:conversationId/messages` | Get conversation messages |
| POST | `/api/ai/:conversationId/messages` | Send a message and receive an AI response |

---

## 📱 Android APK Build

SkillBridge uses Expo Application Services (EAS) to create Android builds.

Run:

```bash
cd mobile

eas build --platform android --profile preview
```

EAS generates an Android APK that can be downloaded and installed on supported Android devices.

**AI availability note:** Building the APK does not package Ollama or Qwen inside the application. The mobile app still needs to connect to a running backend with access to Ollama.

For distribution beyond your local network, deploy the backend and configure a secure, reachable AI service.

---

## 🔐 Security Notes

- Passwords are hashed before being stored.
- JWT authentication protects private API routes.
- Authentication tokens are stored securely using Expo SecureStore.
- AI conversations are associated with authenticated users.
- Never commit `.env` files, database credentials, API secrets, or private keys to GitHub.

---

## 🌱 Project Vision

SkillBridge aims to make learning more collaborative and accessible.

Instead of learning alone, users can teach what they know, learn from others, exchange skills, communicate in real time, and use AI assistance to support their learning journey.

**Learn Together. Teach Together. Grow Together. 🚀**

---

## 👨‍💻 Developed With

Built as a full-stack mobile application using React Native, Expo, Node.js, Express, MongoDB, Socket.IO, and locally powered AI technology.
