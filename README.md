# Hotsbot Inbox for Twenty CRM

An omnichannel AI & live-agent customer support inbox built for **Twenty CRM** (`>=2.40.0`), supporting **WhatsApp**, **Instagram**, **Telegram**, **Facebook**, **TikTok**, and **Webchat**.

Manage multi-channel customer conversations, AI handoffs, internal team notes, and linked CRM records (`Person`, `Company`, and `HotsbotLead`) directly inside Twenty CRM.

---

## Features

- **Omnichannel Support**: Unified inbox for `WHATSAPP`, `INSTAGRAM`, `TELEGRAM`, `FACEBOOK`, `TIKTOK`, and `WEBSITE` channels with channel filter pills and brand icons.
- **Fast Automatic Loading & Infinite Scroll**:
  - Loads an initial viewport + buffer of conversations and messages using server-side sorting (`newest`, `oldest`, `A → Z`, `Z → A`) and filtering.
  - Automatically pre-fetches subsequent conversation pages and older message history as you scroll, with 30-second background sync when the tab is active.
  - Displays full server-wide conversation counts across status tabs (`Bütün söhbətlər`, `İnsan gözləyir`, `AI aktiv`, `Həll edilmiş`).
- **AI & Live Agent Handoff**:
  - Toggle between **Hotsbot AI** and **Canlı Agent Rejimi** (`isAiPaused` / `botStatus`), persisting state and system notifications across refreshes.
  - Links outgoing agent messages and internal notes to the signed-in Twenty workspace member's name.
- **Internal Team Notes (`Daxili Qeydlər`)**:
  - Persisted staff-only notes displayed in both the chat feed and the customer sidebar, with author attribution and author-only deletion.
- **Rich Media Support**:
  - Inline viewer for images, video, and audio attachments, including `.oga` / Ogg Opus voice messages with codec fallback and download links.
- **CRM 360° Context**:
  - Displays **AI Summary**, **Priority / Intent / Sentiment** classification, linked **Person** & **Company** details, and quick inline editing.
- **Secure Webhook Endpoint (`POST /s/hotsbot-webhook`)**:
  - Supports `x-hotsbot-secret` token validation, input sanitization, outbound bot-echo anti-loop protection, and sliding-window rate limiting (30 requests/minute per conversation).

---

## Tech Stack & Requirements

- **Node.js**: `^24.5.0`
- **Package Manager**: `yarn@4.13.0` (`>=4.0.2`)
- **Twenty CLI / SDK**: `2.50.0` (compatible with Twenty `>=2.40.0`)
- **UI & TypeScript**: React `^19.0.0`, TypeScript `^5.9.3`, `twenty-ui` `2.50.0`

---

## Project Structure

```text
src/
├── application-config.ts           # Twenty application definition
├── constants/
│   └── universal-identifiers.ts    # Stable UUIDs for objects, fields, and components
├── objects/
│   ├── hotsbot-conversation.object.ts
│   ├── hotsbot-message.object.ts
│   └── hotsbot-lead.object.ts
├── fields/                         # Custom Person & Company relation/profile fields
├── front-components/
│   ├── main-page.tsx               # Inbox UI front component
│   ├── crm-service.ts              # GraphQL & REST API client
│   ├── time-utils.ts               # 24-hour time formatting helpers
│   └── types.ts                    # Shared TypeScript interfaces
├── logic-functions/
│   ├── hotsbot-webhook.ts          # POST /s/hotsbot-webhook ingestion handler
│   └── health-check.ts             # Health check logic function
└── __tests__/                      # Unit & integration tests
scripts/
├── workspaces.json                 # Target Twenty workspaces for deployment
├── deploy-all.cjs                  # Multi-workspace publish & apply runner
└── patch-twenty-sdk.cjs            # Windows compatibility patch (runs on postinstall)
```

---

## Getting Started

### 1. Install Dependencies
```bash
yarn install
```

### 2. Verify Typecheck, Lint & Unit Tests
```bash
yarn typecheck
yarn lint
yarn test:unit
```

### 3. Deploy to Twenty CRM

Configure your target remote(s) with the Twenty CLI:
```bash
npx twenty remote add --as <remote-name> --url https://your-twenty-domain.com
```

Deploy to a single remote:
```bash
npx twenty app:publish --private --remote <remote-name>
npx twenty apply -f -r <remote-name>
```

Or deploy to all configured workspaces in `scripts/workspaces.json`:
```bash
yarn deploy:all
```

---

## Webhook & REST API Quick Reference

All Twenty API and logic-function endpoints require a Twenty workspace API key:

```http
Authorization: Bearer <YOUR_TWENTY_API_KEY>
Content-Type: application/json
```

- **Webhook ingestion**: `POST /s/hotsbot-webhook` (optional `x-hotsbot-secret` header if `HOTSBOT_WEBHOOK_SECRET` is set)
- **REST objects**:
  - `/rest/hotsbotConversations`
  - `/rest/hotsbotMessages`
  - `/rest/people`
  - `/rest/companies`
- **REST filtering syntax**: `?filter=conversationId[eq]:<ID>` or `?filter=messageId[eq]:<ID>`
- **GraphQL endpoint**: `POST /graphql`

---

## License

MIT
