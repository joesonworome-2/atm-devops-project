# ATM DevOps Project

Microservice ATM demo: React frontend, an API gateway, and three Node/Express services backed by MongoDB.

| Service | Port | Responsibility |
| --- | --- | --- |
| api-gateway | 4000 | Single entrypoint, proxies `/api/auth`, `/api/account`, `/api/transaction` |
| auth-service | 4001 | Login (`POST /api/auth/login`) |
| account-service | 4002 | Balance, deposit, withdraw (`/api/account/...`) |
| transaction-service | 4003 | Deposit/withdraw through account-service + history (`/api/transaction/...`) |
| frontend | 5173 | Vite/React ATM UI |

## Requirements

Node.js 22+ (the Vite 8 frontend build requires it), Docker for MongoDB.

## Run locally

```bash
docker run -d --name atm-mongo -p 27017:27017 mongo:7

for s in auth-service account-service transaction-service api-gateway frontend; do (cd $s && npm install); done

node account-service/src/seed.js   # ACC001, balance 1000
node auth-service/src/seed.js      # student1 / pin 1234 / ACC001

(cd auth-service && npm start) &
(cd account-service && npm start) &
(cd transaction-service && npm start) &
(cd api-gateway && npm start) &
(cd frontend && npm run dev)
```

Open http://localhost:5173 and sign in with `student1` / `1234`.

## Run with Docker Compose

```bash
docker compose up --build
docker compose exec account-service node src/seed.js
docker compose exec auth-service node src/seed.js
```

## Configuration

Copy `.env.example` into each service directory (and `frontend/.env`) and adjust as needed.
Services default to `mongodb://localhost:27017/atmdb`; the gateway and transaction-service
resolve peers through `AUTH_SERVICE_URL`, `ACCOUNT_SERVICE_URL` and `TRANSACTION_SERVICE_URL`.
The frontend reads `VITE_API_URL` (default `http://localhost:4000`).

## API

- `POST /api/auth/login` — `{ username, pin }`
- `GET /api/account/balance/:accountNumber`
- `POST /api/account/deposit` / `POST /api/account/withdraw` — `{ accountNumber, amount }`
- `POST /api/transaction/deposit` / `POST /api/transaction/withdraw` — `{ accountNumber, amount }`
- `GET /api/transaction/history/:accountNumber`
- `GET /health` on every service, `GET /health/services` on the gateway
