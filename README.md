# 🏥 CuraAI

> AI-powered multilingual telemedicine platform for accessible, premium healthcare.

CuraAI is a production-ready telemedicine application that combines AI-driven health assessments, expert doctor consultations, and seamless health record management — all in your preferred language.

## ✨ Features

- 🤖 **AI Consultation** - Talk to an AI doctor for instant health assessments
- 👨‍⚕️ **Doctor Directory** - Book appointments with verified specialists
- 🌐 **10+ Languages** - Auto-translation across Indian languages
- 🏥 **ABHA Integration** - Link your ABHA Health ID for unified health records
- 📋 **Medical Records** - Timeline view of all your health history
- 🗺️ **Nearby Hospitals** - Find hospitals with maps and navigation
- 🎨 **Premium UI** - Modern, accessible, responsive design
- 🔒 **Secure** - JWT authentication, encryption, rate limiting
- 📱 **Real-time** - Socket.IO for live video consultations

## 🏗️ Architecture

```
curaai/
├── frontend/    # React + Vite + TypeScript
├── backend/     # NestJS + Prisma + PostgreSQL
└── docs/        # Documentation
```

## 🛠️ Tech Stack

### Frontend
- React 19 + Vite + TypeScript
- Tailwind CSS + shadcn/ui
- React Router + TanStack Query
- Framer Motion + React Hook Form + Zod
- Socket.IO Client

### Backend
- NestJS + TypeScript
- Prisma ORM + PostgreSQL
- JWT + Refresh Tokens + bcrypt
- Socket.IO for real-time
- Swagger API Docs

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20.x
- PostgreSQL >= 14.x
- npm >= 10.x

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your database credentials

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database with sample data
npm run prisma:seed

# Start development server
npm run start:dev
```

Backend will run on `http://localhost:3000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🔑 Environment Variables

### Backend (.env)

```env
DATABASE_URL="postgresql://user:password@localhost:5432/curaai"
JWT_SECRET=your-secret-key
REFRESH_TOKEN_SECRET=your-refresh-secret
HUME_API_KEY=your-hume-key
GOOGLE_MAPS_API_KEY=your-google-maps-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
# ... see .env.example for full list
```

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-key
```

## 📚 API Documentation

Once the backend is running, visit:
- Swagger Docs: `http://localhost:3000/api/docs`

## 🔐 Default Credentials

After running the seed:

**Patient:**
- Email: `patient@curaai.com`
- Password: `Patient@123`

**Doctors:**
- Email: `anjali.sharma@curaai.com` (and other doctors)
- Password: `Doctor@123`

## 📝 Available Scripts

### Backend
- `npm run start:dev` - Start dev server with hot reload
- `npm run build` - Build for production
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run migrations
- `npm run prisma:seed` - Seed sample data
- `npm run prisma:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🌟 Pages

- **Landing** - Marketing homepage
- **Login/Register** - Authentication
- **Dashboard** - Overview with quick actions
- **AI Consultation** - Voice/text conversation with AI
- **Doctors** - Browse and filter doctors
- **Doctor Details** - View doctor profile
- **Appointments** - Manage appointments
- **Medical Records** - Health records timeline
- **ABHA Health ID** - Link and manage ABHA
- **Nearby Hospitals** - Find hospitals with maps
- **Profile** - User profile
- **Settings** - App preferences

## 🤝 Contributing

This is a production-ready template. Feel free to customize and extend.

## 📄 License

MIT License

## 🙏 Acknowledgments

Built with care for better healthcare accessibility.

---

**Built by the CuraAI team • 2026**
