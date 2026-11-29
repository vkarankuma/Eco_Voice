# 🌱 EcoVoice – Speak. Segregate. Sustain.

**A multilingual, voice-first waste segregation assistant designed to make responsible waste disposal easier for everyday households.**

EcoVoice helps people understand how to segregate and dispose of household waste through simple voice interactions in their preferred language. By reducing confusion around waste categories and disposal practices, EcoVoice aims to encourage better waste-management habits at the household level.

---

## 🚨 Problem Statement

Waste segregation remains a major challenge in many Indian households. People often struggle to identify the correct waste category for everyday items and may not know how or where to dispose of specific types of waste.

Common challenges include:

- Lack of awareness about proper waste segregation.
- Confusion between wet, dry, recyclable, and hazardous waste.
- Language barriers in accessing waste-management information.
- Difficulty finding nearby waste collection facilities.
- Lack of motivation to maintain consistent segregation habits.

## 💡 Our Solution

EcoVoice provides a simple, accessible, voice-based interface that helps users make better waste-disposal decisions.

Users can speak naturally in their preferred language, ask questions about waste items, receive disposal guidance, explore collection centres, and track their waste-management activities.

Our goal is to make waste segregation **simple, accessible, and habitual.**

---

## ✨ Key Features

### 🎙️ 1. Voice-Based Waste Assistant
- Ask questions about waste items using voice.
- Get waste-category identification and disposal guidance.
- Supports multilingual interaction.

### 🌐 2. Multilingual Support
- English
- Hindi
- Telugu

### ♻️ 3. Waste Classification Guidance
Provides guidance for categories such as:
- Wet waste
- Dry waste
- Plastic
- Paper
- Glass
- E-waste
- Batteries
- Domestic hazardous waste
- Sanitary waste

### 📍 4. Collection Centre Locator
Helps users explore nearby waste collection facilities through a map interface.

### 📊 5. Activity History
Allows users to view their recorded waste-management activities and track their participation.

### 🏆 6. Rewards and Engagement
Encourages users to participate in responsible waste-management practices through a habit-building approach.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Voice Interaction | Web Speech API |
| Maps | Leaflet, OpenStreetMap |
| Deployment | Docker, Docker Compose |
| Web Server | Nginx |

---

## 🏗️ System Architecture

```text
             USER
               |
               ▼
       React Frontend
               |
       Voice / Text Input
               |
               ▼
        FastAPI Backend
               |
       ┌───────┴────────┐
       ▼                ▼
  Gemini AI       Knowledge Base
       |                |
       └───────┬────────┘
               |
               ▼
       Waste Guidance
               |
       ┌───────┼────────┐
       ▼       ▼        ▼
    Activity  Centres  User Profile
    History   Locator
```

---

## 🚀 Getting Started

### Prerequisites

- Docker
- Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vkarankuma/Eco_Voice.git
cd Eco_Voice
```

### 2. Configure Environment Variables (Optional)

Copy the example environment file:

```bash
cp .env.example .env
```

Add your Google Gemini API key if you want to enable Gemini-powered responses:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
ALLOWED_ORIGINS=http://localhost:3000
```

**Note:** EcoVoice can start without a Gemini API key. The application provides fallback waste-guidance functionality for supported queries.

Never commit your actual `.env` file or expose API keys publicly.

### 3. Start the Application

Run the following command from the project root:

```bash
docker compose up --build
```

Docker builds and starts the frontend and backend services.

### 4. Access the Application

Open your browser and visit:

```text
http://localhost:3000
```

To stop the application:

```bash
docker compose down
```

---

## 📂 Project Structure

```text
Eco_Voice/
│
├── backend/
│   ├── main.py
│   ├── ai_engine.py
│   ├── knowledge_base.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── wheelhouse/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile
│   └── nginx.conf
│
├── database/
│   └── schema.sql
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 🎯 Target Users

- Indian households
- Students and educational institutions
- Residential communities and apartment associations
- Environment-conscious citizens
- Communities working towards better waste-management practices

---

## 🌍 Expected Impact

EcoVoice aims to:

- Improve awareness of waste segregation.
- Reduce confusion around everyday waste disposal.
- Make waste-management information accessible across languages.
- Encourage consistent household-level segregation habits.
- Promote responsible disposal of recyclable and hazardous waste.

---

## 🔮 Future Scope

- Improve collection-centre discovery and verified location data.
- Integrate municipal waste-management services.
- Add image-based waste identification.
- Introduce community challenges and leaderboards.
- Enable verified waste-drop-off tracking.
- Expand support for additional Indian languages.
- Partner with local NGOs and recycling organizations.

---

## ⚙️ Dependencies and Alternatives

| Dependency | Purpose | Alternative |
|---|---|---|
| Google Gemini API | AI-powered responses | Curated knowledge base and fallback logic |
| Web Speech API | Voice interaction | Text-based interaction |
| OpenStreetMap | Map data | Other mapping providers or verified static centre listings |
| Docker | Application deployment | Manual frontend and backend setup |

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

1. Fork this repository.
2. Create a feature branch.
3. Make your changes.
4. Submit a pull request.

---

## 👨‍💻 Project Information

**Project Name:** EcoVoice  
**Tagline:** Speak. Segregate. Sustain.  
**Category:** Voice-first AI for Sustainable Waste Management  
**Repository:** https://github.com/vkarankuma/Eco_Voice

---

## 📜 License

This project is developed as a hackathon prototype. Add an appropriate open-source license before accepting external contributions.

---

**Let's make waste segregation easier, one conversation at a time. 🌱**
