# 🏦 Backend Ledger Service

<div align="center">

![Node.js]
![Express]
![MongoDB])
![JWT]
![Nodemailer]

> **A production-grade financial ledger backend system** built with Node.js, Express, and MongoDB.  
> Implements real-world banking concepts: double-entry bookkeeping, ACID transactions, idempotency, and immutable audit trails.

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture Diagram](#-architecture-diagram)
- [Project Structure](#-project-structure)
- [Database Schema Design](#-database-schema-design)
- [API Reference](#-api-reference)
- [10-Step Transaction Flow](#-10-step-transaction-flow)
- [Security Implementation](#-security-implementation)
- [Key Design Patterns](#-key-design-patterns)
- [Packages Used](#-packages-used)
- [Environment Variables](#-environment-variables)
- [Getting Started](#-getting-started)
- [Workflow Diagrams](#-workflow-diagrams)

---

## 🌟 Overview

Backend Ledger Service is a **financial-grade REST API** that simulates core banking operations. Instead of storing balance directly in the account (which is error-prone), it derives balance from an **immutable ledger** — the same approach used by real banks and fintech companies like Stripe, Razorpay, and PayTM.

### Core Features

| Feature | Description |
|---|---|
| 🔐 **JWT Authentication** | Stateless auth with token blacklisting on logout |
| 💳 **Multi-Account Support** | One user can have multiple accounts |
| 📒 **Double-Entry Bookkeeping** | Every transaction creates both DEBIT and CREDIT entries |
| ⚛️ **ACID Transactions** | MongoDB sessions ensure atomic, consistent, isolated, durable operations |
| 🔑 **Idempotency** | Duplicate requests never result in duplicate transactions |
| 🔒 **Immutable Ledger** | Ledger entries can never be modified or deleted |
| 📧 **Email Notifications** | OAuth2-based transactional emails via Gmail |
| 👑 **System User** | Special privileged user for seeding initial funds |

---

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Postman / Frontend)               │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTP Requests
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXPRESS APPLICATION                          │
│                                                                  │
│  ┌──────────┐    ┌──────────────┐    ┌───────────────────────┐  │
│  │  Cookie  │    │     JWT      │    │    Request Body       │  │
│  │  Parser  │    │ Verification │    │       Parser          │  │
│  └──────────┘    └──────────────┘    └───────────────────────┘  │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                      ROUTES LAYER                        │    │
│  │  /api/auth   /api/accounts   /api/transactions           │    │
│  └──────────────────────────┬──────────────────────────────┘    │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐    │
│  │                   MIDDLEWARE LAYER                        │    │
│  │        authMiddleware | authSystemUserMiddleware          │    │
│  └──────────────────────────┬──────────────────────────────┘    │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐    │
│  │                  CONTROLLERS LAYER                        │    │
│  │   auth.controller | account.controller | txn.controller  │    │
│  └──────────────────────────┬──────────────────────────────┘    │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐    │
│  │                    SERVICES LAYER                         │    │
│  │                   email.service                           │    │
│  └──────────────────────────┬──────────────────────────────┘    │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐    │
│  │                     MODELS LAYER                          │    │
│  │   user | account | transaction | ledger | tokenBlacklist │    │
│  └──────────────────────────┬──────────────────────────────┘    │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MONGODB DATABASE                         │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐ ┌────────────────┐  │
│  │  users   │ │ accounts │ │transactions │ │    ledgers     │  │
│  └──────────┘ └──────────┘ └─────────────┘ └────────────────┘  │
│                           ┌────────────────────┐                │
│                           │  tokenBlacklists   │                │
│                           └────────────────────┘                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GMAIL (via Nodemailer OAuth2)                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
backend-ledger/
│
├── server.js                    # 🚀 Entry point — starts server
│
└── src/
    ├── app.js                   # ⚙️  Express app setup, middleware, routes
    │
    ├── config/
    │   └── db.js                # 🗄️  MongoDB connection
    │
    ├── routes/
    │   ├── auth.routes.js       # 🔐 /api/auth
    │   ├── account.routes.js    # 💳 /api/accounts
    │   └── transaction.routes.js# 💸 /api/transactions
    │
    ├── controllers/
    │   ├── auth.controller.js   # Register, Login, Logout logic
    │   ├── account.controller.js# Create account, Get balance
    │   └── transaction.controller.js # Create transaction (10-step flow)
    │
    ├── models/
    │   ├── user.model.js        # 👤 User schema + bcrypt hooks
    │   ├── account.model.js     # 🏦 Account schema + getBalance()
    │   ├── transaction.model.js # 💸 Transaction schema
    │   ├── ledger.model.js      # 📒 Immutable ledger schema
    │   └── blackList.model.js   # 🚫 JWT blacklist with TTL
    │
    ├── middleware/
    │   └── auth.middleware.js   # authMiddleware + authSystemUserMiddleware
    │
    └── services/
        └── email.service.js     # 📧 Nodemailer OAuth2 email
```

---

## 🗄️ Database Schema Design

### 👤 User Collection

```
users {
  _id          : ObjectId  (Primary Key)
  email        : String    (unique, indexed, lowercase)
  name         : String
  password     : String    (bcrypt hashed, select: false)
  systemUser   : Boolean   (hidden field, immutable)
  createdAt    : Date
  updatedAt    : Date
}
```

### 🏦 Account Collection

```
accounts {
  _id          : ObjectId  (Primary Key)
  user         : ObjectId  → ref: users  (indexed)
  status       : String    [ACTIVE | FROZEN | CLOSED]
  currency     : String    (default: INR)
  createdAt    : Date
  updatedAt    : Date
}
Compound Index: { user: 1, status: 1 }
```

### 💸 Transaction Collection

```
transactions {
  _id            : ObjectId  (Primary Key)
  fromAccount    : ObjectId  → ref: accounts  (indexed)
  toAccount      : ObjectId  → ref: accounts  (indexed)
  amount         : Number    (min: 0)
  status         : String    [PENDING | COMPLETED | FAILED | REVERSED]
  idempotencyKey : String    (unique, indexed)
  createdAt      : Date
  updatedAt      : Date
}
```

### 📒 Ledger Collection (Immutable)

```
ledgers {
  _id          : ObjectId  (Primary Key)
  account      : ObjectId  → ref: accounts     (indexed, immutable)
  transaction  : ObjectId  → ref: transactions (indexed, immutable)
  amount       : Number    (immutable)
  type         : String    [CREDIT | DEBIT]    (immutable)
}
⛔ NO update/delete operations allowed — enforced via pre-hooks
```

### 🚫 TokenBlacklist Collection

```
tokenBlacklists {
  _id          : ObjectId
  token        : String    (unique)
  createdAt    : Date      (TTL index → auto-delete after 3 days)
}
```

---

## 🌐 API Reference

### 🔐 Auth APIs

#### Register User
```
POST /api/auth/register

Request Body:
{
  "email"    : "user@example.com",
  "password" : "secret123",
  "name"     : "John Doe"
}

Response 201:
{
  "user"  : { "_id", "email", "name" },
  "token" : "eyJhbGci..."
}
Side Effect: Registration email sent via Gmail
```

#### Login User
```
POST /api/auth/login

Request Body:
{
  "email"    : "user@example.com",
  "password" : "secret123"
}

Response 200:
{
  "user"  : { "_id", "email", "name" },
  "token" : "eyJhbGci..."
}
```

#### Logout User
```
POST /api/auth/logout
Headers: Authorization: Bearer <token>

Response 200:
{ "message": "User logged out successfully" }

Side Effect: Token added to blacklist → becomes invalid immediately
```

---

### 💳 Account APIs  *(All require Auth)*

#### Create Account
```
POST /api/accounts
Headers: Authorization: Bearer <token>

Response 201:
{
  "account": {
    "_id"      : "64abc...",
    "user"     : "64xyz...",
    "status"   : "ACTIVE",
    "currency" : "INR"
  }
}
```

#### Get All My Accounts
```
GET /api/accounts
Headers: Authorization: Bearer <token>

Response 200:
{
  "accounts": [ { "_id", "status", "currency", ... }, ... ]
}
```

#### Get Account Balance
```
GET /api/accounts/balance/:accountId
Headers: Authorization: Bearer <token>

Response 200:
{
  "accountId" : "64abc...",
  "balance"   : 5000
}

Note: Balance = SUM(CREDIT entries) - SUM(DEBIT entries) from ledger
```

---

### 💸 Transaction APIs

#### Create Transaction *(Auth required)*
```
POST /api/transactions
Headers: Authorization: Bearer <token>

Request Body:
{
  "fromAccount"    : "64abc...",
  "toAccount"      : "64xyz...",
  "amount"         : 1000,
  "idempotencyKey" : "unique-uuid-v4-here"
}

Response 201:
{
  "message"     : "Transaction completed successfully",
  "transaction" : { "_id", "fromAccount", "toAccount", "amount", "status" }
}
```

#### Seed Initial Funds *(System User only)*
```
POST /api/transactions/system/initial-funds
Headers: Authorization: Bearer <system-token>

Request Body:
{
  "toAccount"      : "64abc...",
  "amount"         : 10000,
  "idempotencyKey" : "unique-uuid-v4-here"
}

Response 201:
{
  "message"     : "Initial funds transaction completed successfully",
  "transaction" : { ... }
}
```

---

## 💰 10-Step Transaction Flow

```
POST /api/transactions  →  createTransaction()
│
├── STEP 1: Validate Request
│   ├── Check: fromAccount, toAccount, amount, idempotencyKey present?
│   └── Find both accounts in DB → 400 if not found
│
├── STEP 2: Idempotency Check
│   ├── Find transaction by idempotencyKey
│   ├── COMPLETED  → 200 "Already processed"
│   ├── PENDING    → 200 "Still processing"
│   ├── FAILED     → 500 "Retry"
│   └── REVERSED   → 500 "Retry"
│
├── STEP 3: Account Status Check
│   └── Both accounts must be ACTIVE → 400 if not
│
├── STEP 4: Balance Check
│   ├── account.getBalance() → MongoDB aggregation on ledger
│   └── balance < amount → 400 "Insufficient balance"
│
├── STEP 5: Start MongoDB Session & Create PENDING Transaction
│   ├── mongoose.startSession()
│   ├── session.startTransaction()
│   └── transactionModel.create([{ ...data, status: "PENDING" }], { session })
│
├── STEP 6: Create DEBIT Ledger Entry
│   └── ledgerModel.create([{ account: fromAccount, type: "DEBIT", ... }], { session })
│
│   [⚠️ 15s artificial delay here for testing idempotency]
│
├── STEP 7: Create CREDIT Ledger Entry
│   └── ledgerModel.create([{ account: toAccount, type: "CREDIT", ... }], { session })
│
├── STEP 8: Mark Transaction COMPLETED
│   └── transactionModel.findOneAndUpdate({ status: "COMPLETED" }, { session })
│
├── STEP 9: Commit MongoDB Session
│   ├── session.commitTransaction()  ← All or Nothing!
│   └── session.endSession()
│
└── STEP 10: Send Email Notification
    └── emailService.sendTransactionEmail(...)
```

### What Happens If It Fails?

```
Any step throws error
        ↓
catch(error) block runs
        ↓
MongoDB auto-rollbacks the session
(No DEBIT, No CREDIT, No COMPLETED status)
        ↓
Transaction stays PENDING in DB
        ↓
Client gets 400 → "Please retry"
        ↓
Client sends same idempotencyKey → Step 2 handles it
```

---

## 🔐 Security Implementation

### JWT Authentication Flow

```
Client sends token (Cookie OR Authorization Header)
         ↓
authMiddleware runs
         ↓
1. Token present?           → No  → 401 Unauthorized
         ↓
2. Token in blacklist?      → Yes → 401 Invalid token
         ↓
3. jwt.verify(token)        → Fail→ 401 Invalid token
         ↓
4. Find user in DB          → OK
         ↓
req.user = user  →  next()  →  Controller
```

### System User Protection

```
authSystemUserMiddleware
         ↓
(All same steps as above, plus:)
         ↓
5. user.systemUser === true? → No → 403 Forbidden
         ↓
Only then → Controller allowed
```

### Password Security
```
userSchema.pre("save") hook
    ↓
password modified?
    ↓ YES
bcrypt.hash(password, 10)  →  stores hashed value
    ↓
Original plain text NEVER stored in DB
```

### Ledger Immutability
```javascript
// These operations are BLOCKED on ledger collection:
findOneAndUpdate  ❌
updateOne         ❌
deleteOne         ❌
deleteMany        ❌
updateMany        ❌
findOneAndDelete  ❌
findOneAndReplace ❌
remove            ❌
```

---

## 🎯 Key Design Patterns

### 1. Double-Entry Bookkeeping
Every money movement creates TWO ledger entries:
```
Transfer ₹1000 from Alice → Bob

DEBIT  entry: Alice's account  -1000
CREDIT entry: Bob's account    +1000

Balance = Total CREDITS - Total DEBITS (from ledger)
```
This ensures financial integrity — money is never "lost" or "created".

### 2. Idempotency Pattern
```
Client generates UUID → sends with request
Server checks: "Have I processed this UUID before?"
  YES → Return cached result (no double charge)
  NO  → Process and store
```

### 3. Ledger-Derived Balance
```
❌ BAD APPROACH:  account.balance = 5000  (mutable, can be corrupted)

✅ GOOD APPROACH: balance = aggregate(ledger entries)
                  = SUM(CREDIT) - SUM(DEBIT)
                  (always accurate, full audit trail)
```

### 4. ACID Transactions with MongoDB Sessions
```
session.startTransaction()
  → debit entry created
  → credit entry created
  → status updated
session.commitTransaction()  ← All committed atomically

If ANY step fails → entire session rolled back
```

### 5. TTL Index for Token Cleanup
```javascript
tokenBlacklistSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 3 }  // 3 days auto-delete
);
// No manual cleanup job needed!
```

---

## 📦 Packages Used

| Package | Version | Purpose |
|---|---|---|
| `express` | 4.x | Web framework, routing, middleware |
| `mongoose` | 7.x | MongoDB ODM, schema, sessions, aggregations |
| `bcryptjs` | 2.x | Password hashing (10 salt rounds) |
| `jsonwebtoken` | 9.x | JWT sign, verify, decode |
| `nodemailer` | 6.x | Email sending via SMTP/OAuth2 |
| `cookie-parser` | 1.x | Parse JWT from cookies |
| `dotenv` | 16.x | Load `.env` environment variables |

---

## 🔧 Environment Variables

Create a `.env` file in the root:

```env
# Server
PORT=3000

# MongoDB
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/ledger

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Gmail OAuth2 (Email Service)
EMAIL_USER=your_gmail@gmail.com
CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_oauth_refresh_token
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18.x
- MongoDB Atlas account (or local MongoDB with replica set for sessions)
- Gmail account with OAuth2 credentials

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/backend-ledger.git
cd backend-ledger

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your credentials

# Start the server
node server.js

# Development mode (with nodemon)
npx nodemon server.js
```

### Create System User (First Time Setup)

```bash
# 1. Register system user via API
POST /api/auth/register
{
  "email": "system@ledger.com",
  "name": "System",
  "password": "supersecret"
}

# 2. Manually set systemUser: true in MongoDB
db.users.updateOne(
  { email: "system@ledger.com" },
  { $set: { systemUser: true } }
)
```

---

## 🔄 Workflow Diagrams

### User Registration & Login Flow
```
User → POST /register
         ↓
   Validate input
         ↓
   Email exists? → 422 Already exists
         ↓
   Hash password (bcrypt, 10 rounds)
         ↓
   Save to DB
         ↓
   Generate JWT (3 day expiry)
         ↓
   Set cookie + return token
         ↓
   Send welcome email (async)
         ↓
   201 Created ✅
```

### Balance Calculation Flow
```
GET /api/accounts/balance/:accountId
         ↓
   Find account (ownership verified)
         ↓
   account.getBalance() called
         ↓
   MongoDB Aggregation Pipeline:
   ┌──────────────────────────────┐
   │ $match: { account: this._id }│
   │ $group: {                    │
   │   totalDebit:  SUM(DEBIT)    │
   │   totalCredit: SUM(CREDIT)   │
   │ }                            │
   │ $project: {                  │
   │   balance: credit - debit    │
   │ }                            │
   └──────────────────────────────┘
         ↓
   Return balance ✅
```

### Logout & Token Blacklist Flow
```
POST /api/auth/logout
         ↓
   Extract token from cookie/header
         ↓
   Insert token into tokenBlacklists collection
   (TTL: 3 days → auto-deleted)
         ↓
   Clear cookie
         ↓
   200 Logged out ✅

Next request with same token:
         ↓
   authMiddleware checks blacklist
         ↓
   Found in blacklist → 401 Unauthorized ❌
```

---

## 💡 Why This Approach Is Production-Grade

| Concept | This Project | Naive Approach |
|---|---|---|
| Balance storage | Derived from ledger (accurate) | Stored in account (risky) |
| Duplicate transactions | Idempotency keys | No protection |
| Partial transfers | ACID MongoDB sessions | Risk of half-transfers |
| Audit trail | Immutable ledger | Easily tampered |
| Token invalidation | Blacklist on logout | Wait for expiry |
| Password storage | bcrypt hashed | Plain text (dangerous) |
| Token cleanup | TTL index (automatic) | Manual cron job |

---

## 📊 MongoDB Indexes Summary

| Collection | Index | Type | Purpose |
|---|---|---|---|
| users | email | Unique | Fast user lookup |
| accounts | user | Single | Find user's accounts |
| accounts | {user, status} | Compound | Filter by user + status |
| transactions | fromAccount | Single | Sender's history |
| transactions | toAccount | Single | Receiver's history |
| transactions | idempotencyKey | Unique | Prevent duplicates |
| ledgers | account | Single | Balance calculation |
| ledgers | transaction | Single | Ledger audit |
| tokenBlacklists | createdAt | TTL | Auto-delete after 3 days |

---

## 👨‍💻 Author

Built with ❤️ using Node.js, Express & MongoDB

> *"A financial system is only as trustworthy as its audit trail."*

---

<div align="center">

⭐ **Star this repo if it helped you!** ⭐

</div>