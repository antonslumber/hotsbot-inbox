# Hotsbot Inbox for Twenty CRM

AI-powered customer support omnichannel inbox for WhatsApp, Instagram, TikTok, Telegram, and Webchat. Seamlessly manage multi-channel conversations directly inside your Twenty CRM workspace.

## Features

- **Omnichannel Support**: Centralized inbox for WhatsApp, Instagram, Telegram, and Website live chat.
- **AI Co-Pilot & Automation**: Real-time AI response suggestions, auto-replies, and human handoff toggles.
- **Deep Twenty CRM Integration**:
  - Two-way connection with Twenty's standard **Person** and **Company** objects.
  - Interactive Person and Company 360° profile views with direct links to call, email, WhatsApp, and social profiles.
  - Automatically correlates incoming conversation threads to CRM records.
- **Live Conversation Flow**: Clean, chronologically ordered chat feed (top-to-bottom) with auto-scroll and rich URL/mention parsing.
- **Secure Webhook Ingestion**: HMAC SHA-256 signature verification, secret key validation, rate-limiting, and replay protection.

## Getting Started

### Installation from Marketplace
1. In your Twenty workspace, navigate to **Settings** > **Apps**.
2. Find **Hotsbot inbox** and click **Install**.
3. Authorize the application permissions.

### Installation via Twenty CLI
```bash
twenty app:install
```

Or deploy to a specific remote workspace:
```bash
twenty app:publish --private --remote your-remote
twenty app:install --remote your-remote
```

## Security & Scopes

Hotsbot Inbox adheres to the principle of least privilege:
- Scoped access strictly to `HotsbotConversation`, `HotsbotMessage`, and linked `Person` & `Company` records.
- Inbound webhooks are authenticated via HMAC SHA-256 and secret tokens.

## License

MIT
