# BriefReady

**Clarity before code.**

BriefReady turns a client's messages into a structured, actionable website brief. It helps freelancers and web developers understand what a client has actually requested, identify missing or ambiguous details, ask focused follow-up questions, and assess whether the project is feasible before committing to it.

## What it does

- **Builds a structured website brief** from a client's original request and follow-up messages.
- **Organises requirements into sections**, including goals, audience, design, pages and navigation, functionality, content, technical requirements, and security and legal considerations.
- **Distinguishes confirmed, unclear, and missing information** instead of presenting assumptions as facts.
- **Verifies supporting quotes** against the client's original messages so that extracted requirements remain traceable to their source.
- **Finds vague phrases** such as “modern website” or “smooth user experience” and suggests specific questions to clarify what the client means.
- **Supports follow-ups** so later client messages can resolve previously missing or unclear requirements.
- **Assesses project feasibility** using budget, payment, third-party costs, scope changes, deadline, launch priorities, and the availability of project materials.
- **Generates follow-up questions** that can be sent to the client.
- **Exports a brief** in a format that can be used as a project reference.
- **Saves brief sessions** to MongoDB when database configuration is available.

## How the workflow works

1. Add the client's initial request or conversation.
2. BriefReady analyses the messages against its website-brief questions.
3. Review the extracted requirements and their status:
   - **Confirmed** — the client clearly provided the information.
   - **Unclear** — the client mentioned it, but the detail needs clarification.
   - **Missing** — the client has not provided the information.
4. Review any vague phrases and ask the suggested follow-up questions.
5. Add the client's replies and analyse the updated conversation.
6. Run the feasibility assessment once the required commercial and timeline details have been established.
7. Export the resulting brief and use it to plan the project.

## Technology

BriefReady is built with:

- **Next.js** — application framework and API routes
- **React** — user interface
- **TypeScript** — application logic and type safety
- **Tailwind CSS** — styling
- **Zod** — request validation and structured model-output validation
- **MongoDB** — optional session storage
- **Google Gemini API** — primary AI provider when configured
- **Groq API** — alternative AI provider when configured

The AI integration supports provider selection and fallback behaviour. Configure one or both providers using environment variables.

## Getting started

### Requirements

- Node.js (use a current version compatible with the project's Next.js version)
- npm
- An API key for at least one supported AI provider
- MongoDB, if you want session persistence

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/briefready.git
cd briefready
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

If the repository does not include an `.env.example` file yet, create `.env.local` manually and add the variables listed below.

### Environment variables

```env
# Add at least one AI provider key
GEMINI_API_KEY=
GROQ_API_KEY=

# Optional model overrides
GEMINI_MODEL=gemini-3.5-flash-lite
GROQ_MODEL=openai/gpt-oss-20b

# Optional MongoDB session storage
MONGODB_URI=
MONGODB_DB=briefready
```

At least one of `GEMINI_API_KEY` or `GROQ_API_KEY` must be configured for AI analysis. If both are configured, BriefReady can use the other provider as a fallback when the first provider is slow or fails.

MongoDB is optional. Without a working `MONGODB_URI`, analysis can still run, but sessions will not be saved to the database. Keep all API keys and database credentials server-side: **never commit `.env.local` or expose secret values in client-side code.**

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production build

```bash
npm run build
npm run start
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/analyze` | Analyses client messages and returns a structured website brief. |
| `POST` | `/api/feasibility` | Assesses project feasibility from the supplied client messages. |
| `POST` | `/api/sessions` | Retrieves saved sessions by their session IDs. |

The analysis and feasibility endpoints accept a `sources` array containing client messages. Each message is limited to 8,000 characters, and a request can contain up to 8 messages.

## Project structure

```text
src/
├── app/
│   ├── api/
│   │   ├── analyze/       # Website brief analysis endpoint
│   │   ├── feasibility/   # Project feasibility endpoint
│   │   └── sessions/      # Saved session retrieval endpoint
│   ├── workspace/         # Brief workspace
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout and metadata
│   └── page.tsx           # Landing page
├── components/            # UI components
└── lib/
    ├── database.ts        # MongoDB session storage
    ├── export.ts          # Brief and email formatting
    ├── feasibility.ts     # Feasibility assessment logic
    ├── gemini.ts          # AI provider integration
    ├── pdf.ts             # PDF-related functionality
    ├── questions.ts       # Website brief questions
    ├── speech/            # Speech-related client and worker modules
    ├── types.ts           # Shared types and validation schemas
    └── verify.ts          # Source quote verification
```

## Design principles

BriefReady is designed around a few important principles:

- **Do not turn assumptions into requirements.** Missing information stays missing until the client confirms it.
- **Keep requirements traceable.** Extracted details should be supported by the client's own words.
- **Clarify before committing.** Vague requests should lead to useful questions, not arbitrary design decisions.
- **Separate project definition from feasibility.** Understanding what needs to be built and deciding whether it can be delivered are related, but distinct tasks.
- **Keep the freelancer in control.** AI-generated analysis is a starting point for review, not a replacement for professional judgement.

## Deployment

BriefReady can be deployed to a Node.js-compatible hosting platform such as Vercel.

When deploying, add the required environment variables in the hosting provider's project settings. Configure the same AI provider keys and, if required, the MongoDB connection string. Redeploy after changing environment variables so the new deployment receives the updated configuration.

For MongoDB, ensure that the deployment environment is allowed to connect to the cluster and that the database user has the required permissions.

## Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a branch for your change.
3. Make and test your changes.
4. Open a pull request with a clear description of the update.

## License

No license has been specified yet. Unless a license is added to this repository, the source code is not automatically granted permission for reuse, redistribution, or modification by others.
