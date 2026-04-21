# Urban Flora Exchange API

A community-driven REST API for plant enthusiasts to share and swap plant cuttings. This MVP enables users to list plants they're willing to trade, discover available plants, and manage trade requests.

## How It Works

### Core Concepts
- **Users**: Members of the community who can own plants and initiate trades
- **Plants**: Individual plant cuttings that users list for potential trades
- **Trades**: Requests to exchange a plant between two users

### Data Model
```
User (1) ──────────── (Many) Plant
  ├─ username, email, role
  └─ plants I own

User (1) ──────────── (Many) Trade (as requester)
  └─ trades I've initiated

Plant (1) ──────────── (Many) Trade
  └─ trade requests for this plant
```

### Workflow
1. **User Registration**: A user signs up with a username and email
2. **List a Plant**: User creates a plant cutting entry (species, condition, availability)
3. **Request a Trade**: Another user discovers the plant and initiates a trade request
4. **Manage Trades**: Plant owner approves or declines the trade request
5. **Track Status**: Both parties can see the status of pending, approved, or declined trades

## Getting Started

### Installation & Setup
```bash
# Install dependencies
npm install

# Initialize database schema
npm run db:setup

# Seed test data (optional)
npm run db:seed

# Start server
npm start
```

Server runs on `http://localhost:3000`

## API Documentation

### Plant Endpoints (`/api/plants`)
| Method | Path | Body | Response | Purpose |
|--------|------|------|----------|---------|
| GET | `/api/plants` | — | Array of plants | Browse all available plants |
| POST | `/api/plants` | `{ species, condition, userId }` | Created plant object | List a new plant for trade |
| PUT | `/api/plants/:id` | `{ species, condition, isAvailable }` | Updated plant | Update plant details or availability |
| DELETE | `/api/plants/:id` | — | 204 No Content | Remove a plant listing |

**Example:**
```bash
curl -X POST http://localhost:3000/api/plants \
  -H "Content-Type: application/json" \
  -d '{ "species": "Monstera", "condition": "Healthy", "userId": 1 }'
```

### User Endpoints (`/api/users`)
| Method | Path | Body | Response | Purpose |
|--------|------|------|----------|---------|
| GET | `/api/users` | — | Array of users | Get all community members |
| GET | `/api/users/:id` | — | User object | Get user profile & details |
| POST | `/api/users` | `{ username, email, role }` | Created user | Register a new member |
| PUT | `/api/users/:id` | `{ username, email, role }` | Updated user | Update user profile |
| DELETE | `/api/users/:id` | — | 204 No Content | Remove user account |

**Example:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{ "username": "PlantLover", "email": "user@example.com", "role": "Member" }'
```

### Trade Endpoints (`/api/trades`)
| Method | Path | Body | Response | Purpose |
|--------|------|------|----------|---------|
| GET | `/api/trades` | — | Array of trades | View all trade requests |
| GET | `/api/trades/:id` | — | Trade object | Get specific trade details |
| POST | `/api/trades` | `{ requesterId, plantId, status }` | Created trade | Initiate a trade request |
| PUT | `/api/trades/:id` | `{ status }` | Updated trade | Approve/decline/update trade |
| DELETE | `/api/trades/:id` | — | 204 No Content | Cancel a trade request |

**Trade Status Values**: `pending`, `approved`, `declined`

**Example:**
```bash
curl -X POST http://localhost:3000/api/trades \
  -H "Content-Type: application/json" \
  -d '{ "requesterId": 2, "plantId": 1, "status": "pending" }'

# Approve the trade
curl -X PUT http://localhost:3000/api/trades/1 \
  -H "Content-Type: application/json" \
  -d '{ "status": "approved" }'
```

## Testing

```bash
# Run all tests with Jest/Supertest
npm test

# Run tests in watch mode
npm test -- --watch
```

## Project Structure
```
├── .env                   # Environment variables (JWT_SECRET, PORT)
├── app.js                 # Express application setup
├── server.js              # Server entry point
├── package.json           # Dependencies & scripts
├── config/
│   └── database.js        # SQLite configuration
├── database/
│   ├── setup.js           # Database schema & relationships
│   ├── seed.js            # Sample test data
│   └── models/
│       ├── User.js        # User model (with password hashing)
│       ├── Plant.js       # Plant model
│       └── Trade.js       # Trade model
├── routes/
│   ├── authRoutes.js      # Authentication endpoints (register, login)
│   ├── userRoutes.js      # User CRUD endpoints
│   ├── plantRoutes.js     # Plant CRUD endpoints
│   └── tradeRoutes.js     # Trade CRUD endpoints
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   ├── authorize.js       # Role-based authorization middleware
│   ├── checkOwnership.js  # Resource ownership validation
│   ├── logger.js          # HTTP request logger
│   └── errorHandler.js    # Global error handler
└── tests/
    └── api.test.js        # API integration tests
```

## Current MVP Features
- ✅ User registration and authentication (JWT-based)
- ✅ Secure password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Resource ownership validation
- ✅ User profiles and management (CRUD)
- ✅ Plant listing management (CRUD)
- ✅ Trade request creation and status tracking
- ✅ Request logging and error handling
- ✅ SQLite database with relationships
- ✅ API integration tests

## Known Limitations & Future Improvements
- ⚠️ **Validation**: Limited input validation; could enhance with more comprehensive checks
- ⚠️ **Search & Filtering**: Basic endpoints only; could add advanced search/filtering capabilities
- ⚠️ **Rate Limiting**: No rate limiting implemented; recommended for production
- ⚠️ **Token Blacklisting**: No token revocation mechanism; consider for logout functionality
- 🔄 **Pagination**: Could implement cursor-based pagination for large datasets
- 🔄 **Analytics**: Trade completion statistics and user insights
- 🔄 **Email Notifications**: Alert users of trade requests and status changes
