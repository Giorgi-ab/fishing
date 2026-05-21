# Georgia Fishing Weather & Map

Production-ready boilerplate for a Georgia-specific fishing weather mobile app.

## Packages

- `backend/`: Express + TypeScript + Prisma + PostgreSQL
- `mobile/`: Expo React Native + TypeScript + Expo Router + NativeWind

## Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

The API starts on `http://localhost:4000` by default.

## Mobile

```bash
cd mobile
cp .env.example .env
npm install
npx expo start
```

Set `EXPO_PUBLIC_API_URL` to the backend URL reachable from your simulator or device. Android emulators usually need `http://10.0.2.2:4000` instead of `http://localhost:4000`.
