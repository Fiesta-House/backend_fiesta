# Fiesta AI – Backend

**Fiesta AI** is the conversational AI and business-operations backend for Fiesta House Maternity.

It powers customer conversations across WhatsApp, Instagram and the website, while supporting business operations such as booking enquiries, appointment scheduling, rescheduling, payment processing, customer records and administrative notifications.

This repository contains the backend application, AI orchestration, integrations, database access, knowledge retrieval, operational safeguards and testing tools.

**Repository:** https://github.com/Fiesta-House/backend_fiesta

**Frontend:** https://github.com/Fiesta-House/Fiesta-House-Maternity

---

## 1. Project Overview

Fiesta AI is designed to act as a conversational booking and business assistant.

Its responsibilities include:

- Receiving and processing customer messages.
- Understanding customer questions and conversational context.
- Retrieving relevant Fiesta House business information.
- Generating natural-language responses.
- Managing booking and rescheduling workflows.
- Checking appointment availability.
- Integrating with M-Pesa payment services.
- Integrating with Google Calendar.
- Maintaining customer conversation history and memory.
- Providing notifications and operational information to the admin dashboard.
- Recording AI performance and conversation metrics.

The backend uses a hybrid architecture: AI models handle natural conversation and reasoning, while deterministic application logic controls important business facts and actions.

## 2. Related Repositories

| Repository | Responsibility |
|---|---|
| Fiesta House Maternity | Website and customer-facing frontend |
| backend_fiesta | AI engine, APIs, integrations and business logic |

### High-level architecture

```text
                 CUSTOMERS
                     |
          ------------------------
          |          |           |
        WhatsApp  Instagram    Website
          |          |           |
          v          v           v
       WhatsApp   Instagram    Web Chat
       Webhook     Webhook       API
          |          |           |
          ------------------------
                     |
                     v
              FIESTA AI BACKEND
                     |
              AGENT ORCHESTRATOR
                     |
          -------------------------
          |           |           |
          v           v           v
       AI MODEL      RAG       Business Logic
          |           |           |
          |        Pinecone       |
          |        Embeddings     |
          |                       |
          -------------------------
                     |
          -------------------------
          |           |           |
          v           v           v
       PostgreSQL  Google       M-Pesa
        / Prisma   Calendar     Services
          |
          v
     Customer, Booking,
     Payment and Message Data
          |
          v
      API / Socket Events
          |
          v
       ADMIN DASHBOARD
```

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 20 | Backend runtime |
| TypeScript | Application development |
| Express 5 | HTTP server and API routing |
| PostgreSQL | Persistent application database |
| Prisma ORM | Database access and schema management |
| Groq / compatible AI providers | Conversational model integration |
| OpenAI SDK | AI provider communication |
| Xenova Transformers | Local text embeddings |
| Pinecone | Vector search and knowledge retrieval |
| Socket.IO | Real-time administrative events |
| Google APIs | Google Calendar integration |
| M-Pesa Daraja | Payment initiation and callbacks |
| Meta Graph API | WhatsApp and Instagram integrations |
| 360dialog | Alternative WhatsApp provider |
| Node Cron | Scheduled backend tasks |

## 4. Repository Structure

The main repository contains:

```text
backend_fiesta/
│
├── .githooks/
│
├── docs/
│   ├── AI_ENGINE_DEEP_DIVE.md
│   ├── AI_SYSTEM_RULES_AND_POLICIES.md
│   ├── BOOKING_DRAFTS_README.md
│   └── OBSERVABILITY_AND_EVALS.md
│
├── evals/
│   └── Golden conversation evaluation data
│
├── prisma/
│   └── Database schema and Prisma configuration
│
├── scripts/
│   ├── Knowledge management
│   ├── Admin seeding
│   ├── Security checks
│   └── Maintenance utilities
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── Other application modules
│
├── app.ts
├── run_ingestion.ts
├── knowledge_base_rows.csv
├── knowledge_base_rows.json
├── package.json
├── prisma.config.ts
├── tsconfig.json
└── .env.example
```

The `src` directory contains the main backend application modules.

The `app.ts` file is the application entry point. It configures the Express application and its integrations.

The `prisma` directory contains the database schema and related configuration.

The `docs` directory contains deeper technical documentation for the AI engine, policies, booking workflows and observability.

## 5. How the AI Engine Works

The AI engine is responsible for understanding incoming messages and producing appropriate responses.

Its main orchestration service is:

`src/services/agent/agent.service.ts`

The general processing sequence is:

1. Receive a customer message.
2. Identify the customer and conversation context.
3. Record relevant metrics and sentiment information.
4. Check system reliability and usage safeguards.
5. Run applicable deterministic conversation flows.
6. Retrieve relevant business knowledge when needed.
7. Send the relevant context to the AI model.
8. Process any permitted tool calls.
9. Apply business rules and validate important actions.
10. Return the response.
11. Persist relevant conversation information and metrics.

Not every message requires a model call. Known informational questions and certain booking-related situations can be handled by deterministic flows.

This improves reliability, reduces unnecessary model usage and prevents the model from inventing operational facts.

## 6. Retrieval-Augmented Generation (RAG)

Fiesta AI uses Retrieval-Augmented Generation to provide the model with relevant business information.

The retrieval system combines:

- Xenova `all-MiniLM-L6-v2` for local text embeddings.
- Pinecone for vector storage and similarity searches.
- Business knowledge and FAQ content.
- Retrieved context supplied to the AI model.

### Retrieval process

```text
Customer Message
       |
       v
Text Embedding
       |
       v
Pinecone Search
       |
       v
Relevant Knowledge Chunks
       |
       v
Business Context
       |
       v
AI Model
       |
       v
Customer Response
```

### Knowledge ingestion

Knowledge ingestion prepares business information for retrieval.

The general process is:

1. Collect information from approved business sources.
2. Extract and clean the content.
3. Split the content into manageable chunks.
4. Generate embeddings.
5. Store the vectors in Pinecone.
6. Maintain local knowledge backups.

Useful commands:

```bash
npm run knowledge:seed
npm run knowledge:ingest
npm run knowledge:refresh
```

Knowledge retrieval should be used for general business information. Transactional information such as package prices, payment results and live booking availability must come from authoritative application data.

## 7. Conversation Channels

The backend supports multiple customer communication channels.

### WhatsApp

WhatsApp messages enter through the webhook integration.

The backend:

- Verifies incoming webhook authenticity.
- Identifies the customer.
- Prevents duplicate message processing.
- Stores inbound messages.
- Groups rapid consecutive messages using a debounce mechanism.
- Processes the conversation.
- Sends the response through the configured WhatsApp provider.

Supported provider options include Meta and 360dialog.

### Instagram

Instagram messages are received through the Instagram integration.

The backend processes customer enquiries and generates informational responses.

Booking creation is restricted on Instagram, with customers directed to WhatsApp for booking workflows.

### Website chat

The website communicates with the backend through the web chat API.

The web chat uses a session-based request flow, with session creation followed by chat messages.

The frontend repository is responsible for the customer-facing chat interface. The backend handles the actual conversation processing.

## 8. Booking and Rescheduling

Booking operations are handled by backend services rather than relying solely on AI-generated responses.

The system uses booking records and booking drafts to manage workflow states.

### Booking process

```text
Customer Provides Details
          |
          v
Validate Package,
Date and Time
          |
          v
Check Availability
          |
          v
Save Booking Proposal
          |
          v
Await Customer Confirmation
          |
          v
Initiate Payment
          |
          v
Receive M-Pesa Callback
          |
          v
Verify Payment
          |
          v
Confirm Booking
```

The system separates proposing a booking from confirming it.

This prevents the AI from initiating a payment-related action merely because a customer expresses general interest.

### Booking safeguards

- A booking proposal must be presented before confirmation.
- Confirmation must happen in a subsequent conversation turn.
- Availability must be checked before proposing a booking.
- Payment success must be established through the payment callback.
- Booking state is persisted in the database.
- Rescheduling requires its own proposal and confirmation process.
- Stale booking drafts must not be treated as valid confirmations.

The `BookingDraft` model stores the state of pending customer actions.

Further details are available in `docs/BOOKING_DRAFTS_README.md`.

## 9. Database and Data Management

The application uses PostgreSQL with Prisma ORM.

Important data models include:

- Customer
- Message
- Booking
- BookingDraft
- Payment
- CustomerMemory
- SentimentScore
- Escalation
- Notification
- AiJobMetric

Prisma manages database access and provides the application with structured database operations.

Useful commands:

```bash
npx prisma generate
npx prisma db push
```

Use database commands carefully. Production database changes should follow the project's established migration and backup procedure.

## 10. External Integrations

The backend connects to several external services.

| Integration | Responsibility |
|---|---|
| Groq and configured AI providers | Language model processing |
| Pinecone | Knowledge retrieval |
| Google Calendar | Appointment calendar operations |
| M-Pesa Daraja | Payment initiation and payment callbacks |
| Meta WhatsApp API | WhatsApp communication |
| 360dialog | Alternative WhatsApp communication |
| Instagram Graph API | Instagram communication |
| PostgreSQL | Persistent data storage |
| Socket.IO | Real-time administrative updates |

Each integration requires its own credentials and configuration.

## 11. Real-Time Notifications and Monitoring

Socket.IO provides real-time communication for administrative interfaces.

The backend also records information that helps monitor AI performance.

Examples include:

- AI execution success and failure.
- Response latency.
- Fallback responses.
- Circuit-breaker activity.
- Sentiment information.
- Escalations.
- Conversation learning records.

The observability system supports performance analysis, including latency percentiles, success rates, fallback rates and strategy usage.

Further information is available in:

`docs/OBSERVABILITY_AND_EVALS.md`

## 12. Reliability and Error Handling

The backend includes safeguards intended to keep customer conversations working when external services experience problems.

These include:

- Circuit-breaker protection.
- Safe fallback responses.
- Provider failure classification.
- Token usage limits.
- Webhook verification.
- Message deduplication.
- Rate limiting.
- Protected non-critical database operations.

The objective is to avoid allowing a failure in one external integration to unnecessarily bring down the entire customer conversation.

## 13. Local Development Setup

### Requirements

- Node.js 20
- npm
- PostgreSQL
- Required external service credentials

### Clone the repository

```bash
git clone https://github.com/Fiesta-House/backend_fiesta.git
```

Navigate into the directory:

```bash
cd backend_fiesta
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Copy the example configuration:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Update `.env` with the appropriate credentials and configuration.

Do not commit real credentials or private keys.

### Generate Prisma client

```bash
npx prisma generate
```

### Start development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Start production application

```bash
npm start
```

The production start command runs the compiled application from `dist/app.js`.

## 14. Environment Configuration

The `.env.example` file provides the configuration template.

Environment settings cover several categories:

| Category | Example variables |
|---|---|
| Server | `PORT`, `NODE_ENV` |
| Database | `DATABASE_URL` |
| AI providers | `GROQ_API_KEY`, `GROQ_CHAT_MODEL`, Gemini settings |
| Vector database | `PINECONE_API_KEY`, `PINECONE_INDEX_NAME` |
| WhatsApp | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_VERIFY_TOKEN` |
| Instagram | `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_APP_SECRET` |
| Facebook | `FB_PAGE_ACCESS_TOKEN`, `FB_PAGE_ID` |
| M-Pesa | `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET` |
| Web chat | `CHAT_SESSION_SECRET` and chat rate-limit settings |
| Google Calendar | `GOOGLE_SERVICE_ACCOUNT_KEY`, `GOOGLE_CALENDAR_ID` |
| Security | `AUTH_JWT_SECRET`, webhook and callback secrets |

The complete list and comments are maintained in `.env.example`.

The actual active provider configuration, fallback order and required settings must be checked against the current application code before changing production configuration.

## 15. Available npm Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma client and compile TypeScript |
| `npm start` | Start compiled production application |
| `npm test` | Run automated tests |
| `npm run test:replay` | Run conversation replay tests |
| `npm run evals` | Run offline AI evaluation suite |
| `npm run evals:live` | Run live AI evaluation suite |
| `npm run knowledge:seed` | Seed knowledge-base data |
| `npm run knowledge:ingest` | Run knowledge ingestion |
| `npm run knowledge:refresh` | Refresh knowledge sources |
| `npm run admin:seed` | Create or update an admin account |
| `npm run security:scan-secrets` | Scan for exposed secrets |
| `npm run security:check` | Run security check |
| `npm run hooks:install` | Install repository hooks |

## 16. Testing and Evaluation

The backend uses Node's built-in test runner with TypeScript support.

Run the automated tests:

```bash
npm test
```

Run offline AI evaluations:

```bash
npm run evals
```

Run live AI evaluations:

```bash
npm run evals:live
```

The evaluation system helps identify regressions in conversation handling, booking workflows, model behaviour and routing.

Before deploying changes to AI prompts, conversation flows or booking logic, run the relevant tests and evaluations.

## 17. Security

Security is important because the backend handles customer information, bookings and payment-related operations.

Important practices:

- Keep private credentials in environment variables.
- Never commit `.env` files containing real secrets.
- Use strong authentication secrets.
- Verify incoming webhook signatures.
- Protect administrative API endpoints.
- Validate payment callbacks before confirming bookings.
- Apply rate limits to public endpoints.
- Keep database credentials private.
- Avoid logging sensitive customer information unnecessarily.

Run the repository security scan using:

```bash
npm run security:check
```

## 18. Deployment

The application is designed to run as a Node.js backend service.

The deployment environment must provide:

- A compatible Node.js runtime.
- Installed production dependencies.
- Required environment variables.
- Database connectivity.
- Access to the configured external integrations.
- A valid production build.

The production application is started with:

```bash
npm start
```

Before deployment:

1. Confirm the correct branch and source revision.
2. Verify environment variables.
3. Confirm database connectivity.
4. Generate the Prisma client.
5. Build the TypeScript application.
6. Run relevant tests.
7. Confirm the production start command.
8. Verify API and webhook connectivity.
9. Check application logs after deployment.

Hosting-specific configuration should be maintained separately from the core application documentation.

## 19. Troubleshooting

### Database connection failure

Check:

- `DATABASE_URL`.
- Database host and port.
- Database credentials.
- Database availability.
- Prisma client generation.

### AI responses fail

Check:

- AI provider credentials.
- Model configuration.
- Provider availability and quotas.
- Backend logs.
- Circuit-breaker state.
- Pinecone connectivity where retrieval is required.

### Knowledge retrieval is inaccurate

Check:

- Source content.
- Knowledge ingestion logs.
- Embedding generation.
- Pinecone index configuration.
- Whether the knowledge index has been refreshed.

### WhatsApp messages are not received

Check:

- Webhook URL.
- Meta webhook subscription.
- Verify token.
- Application secret.
- Provider configuration.
- Webhook signature verification.

### Booking availability is incorrect

Check:

- Package duration.
- Existing bookings.
- Pending booking drafts.
- Google Calendar events.
- Business timezone configuration.

### M-Pesa payment is not confirmed

Check:

- Daraja credentials.
- Callback URL.
- Callback secret.
- Callback delivery.
- Payment records.
- Backend logs.

Never manually assume a payment succeeded simply because a customer reports making payment.

## 20. Additional Technical Documentation

The repository contains more detailed documents covering specific subsystems.

| Document | Description |
|---|---|
| [AI Engine Deep Dive](docs/AI_ENGINE_DEEP_DIVE.md) | Detailed explanation of the AI processing pipeline |
| [AI System Rules and Policies](docs/AI_SYSTEM_RULES_AND_POLICIES.md) | Assistant behaviour and operational restrictions |
| [Booking Drafts](docs/BOOKING_DRAFTS_README.md) | Booking and rescheduling workflow states |
| [Observability and Evaluations](docs/OBSERVABILITY_AND_EVALS.md) | Monitoring, metrics and AI evaluation |

These documents should be consulted before making significant changes to the corresponding subsystems.

---

## Project Information

**Project:** Fiesta AI Backend  
**Organisation:** Fiesta House  
**Repository:** https://github.com/Fiesta-House/backend_fiesta  
**Runtime:** Node.js 20  
**Language:** TypeScript  
**Framework:** Express  
**Database:** PostgreSQL with Prisma  
**Architecture:** API-based conversational AI backend

The backend is the central processing layer behind Fiesta AI. It connects customer communication channels, AI services, business rules, database operations and external integrations into one system.
