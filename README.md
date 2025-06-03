# SmartForms AI - Tax Form Assistant Demo

A standalone Next.js demo showcasing AI-assisted multi-step tax form completion with review, edit, and export capabilities. Built with CopilotKit for intelligent form filling.

## Features

- **Multi-Step Form Wizard**: Guided workflow through Personal Info → Income → Deductions → Review → Export
- **AI-Powered Form Filling**: Natural language input fills form fields automatically
- **Form Validation**: Zod schemas ensure data consistency and accuracy
- **Review & Edit**: Summary view with quick navigation to edit any section
- **Export Functionality**: Download as PDF (with watermark) or structured JSON
- **Modern UI**: Professional SmartForms AI branding with responsive design

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, shadcn/ui, Tailwind CSS
- **AI Integration**: CopilotKit (React Core, UI, Runtime)
- **Form Management**: React Hook Form, Zod validation
- **PDF Generation**: jsPDF
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- OpenAI API key

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd smartforms-ai-demo
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. Start the development server:
   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
smartforms-ai-demo/
├── app/
│   ├── api/copilotkit/route.ts    # CopilotKit runtime endpoint
│   ├── form/[formId]/page.tsx     # Form page route
│   ├── layout.tsx                 # Root layout with CopilotKit provider
│   ├── page.tsx                   # Landing page
│   └── globals.css                # Global styles with branding
├── components/
│   ├── forms/
│   │   ├── TaxFormWizard.tsx     # Main wizard container
│   │   ├── FormStepper.tsx       # Progress indicator
│   │   └── steps/                 # Individual form steps
│   └── ui/                        # shadcn/ui components
├── lib/
│   ├── form-data.ts              # TypeScript interfaces
│   ├── form-schemas.ts           # Zod validation schemas
│   ├── prompts.ts                # AI assistant prompts
│   ├── export.ts                 # PDF/JSON export utilities
│   └── sample-data.ts            # Sample form data for demo
└── public/                        # Static assets
```

## Usage

### Basic Flow

1. **Landing Page**: Click "Start Form 1040 demo" or navigate to `/form/1040`
2. **AI Assistant**: The CopilotPopup opens automatically. You can:
   - Type natural language: "I made $75,000 on W-2 and $8,200 on 1099-NEC"
   - Fill forms manually
   - Mix both approaches
3. **Form Steps**: Navigate through 5 steps using Next/Previous buttons or the stepper
4. **Review**: Check all entered information and edit if needed
5. **Export**: Download as PDF (with "DEMO - NOT FOR TAX FILING" watermark) or JSON

### Sample Data

Click "Load sample scenario" in the form wizard to populate with example data for quick demo.

## AI Assistant Capabilities

The AI assistant can:
- Fill personal information (name, SSN, filing status, dependents)
- Add W-2 income entries
- Add 1099 income entries (MISC, INT, DIV, NEC)
- Set other income (interest, dividends)
- Configure deductions (standard or itemized)
- Set tax credits
- Navigate between form steps
- Validate data formats (SSN, EIN, dates)

## Demo Notice

⚠️ **This is a demonstration project only.** 

- Not for actual tax filing
- Tax calculations are simplified (22% bracket estimate)
- PDF exports include watermark: "DEMO - NOT FOR TAX FILING"
- Consult a tax professional for real tax preparation

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key for CopilotKit | Yes |

## Building for Production

```bash
pnpm build
pnpm start
```

## License

This is a demo project for proposal purposes.

## Credits

Built with:
- [CopilotKit](https://copilotkit.ai/) - AI integration framework
- [Next.js](https://nextjs.org/) - React framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Zod](https://zod.dev/) - Schema validation
