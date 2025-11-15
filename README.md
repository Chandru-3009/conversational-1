# Conversation Intent Builder

A modern, intuitive web application for creating and managing AI agents with conversation flows. Built with React, TypeScript, and Tailwind CSS.

> **Note**: This project uses [pnpm](https://pnpm.io/) as the package manager for faster, more efficient dependency management.

## 🚀 Features

- **Agent Management**: Create, edit, and manage AI agents with custom personalities and behaviors
- **Dashboard Overview**: Get a quick overview of your agents and their status with performance metrics
- **Section Organization**: Group related intents into logical conversation sections with drag-and-drop reordering
- **Intent Management**: Create and organize conversation intents with advanced data extraction capabilities
- **Results View**: Preview and test your agent conversations with real-time simulation
- **Modern UI**: Beautiful, responsive interface built with Tailwind CSS and animated backgrounds
- **Type Safety**: Full TypeScript support for better development experience
- **API Integration**: Complete CRUD operations for agents, sections, and intents with real-time sync
- **Form Validation**: Comprehensive form validation using React Hook Form with Zod schemas
- **Loading States**: Sophisticated loading state management across all operations
- **Error Handling**: Centralized error management with user-friendly feedback
- **Agent Deployment**: Deploy agents for production use with status tracking
- **Share Functionality**: Share agent configurations with unique IDs
- **Responsive Design**: Mobile-first design with smooth animations and transitions

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives with custom styling
- **Form Handling**: React Hook Form with Zod validation
- **State Management**: React Context API with TanStack React Query
- **Data Fetching**: TanStack React Query for server state management
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Routing**: React Router DOM
- **Validation**: Zod schema validation

## 📦 Installation

- **Prerequisite**: You need `pnpm` installed globally. If not already installed, run:
```bash
 npm install -g pnpm
```

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Nutrina-agent-intent-builder
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Start the development server**
   ```bash
   pnpm dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── ui/            # Reusable UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── modal.tsx
│   │   ├── toggle.tsx
│   │   ├── checkbox.tsx
│   │   ├── status-indicator.tsx
│   │   ├── draggable-section.tsx
│   │   ├── validation-summary.tsx
│   │   ├── error-message.tsx
│   │   └── separator.tsx
│   ├── Dashboard.tsx  # Main dashboard view
│   ├── ConversationForm.tsx  # Agent creation/editing form
│   ├── ConversationFormHeader.tsx  # Form header with navigation
│   ├── ConversationFormTabs.tsx  # Tab navigation for form sections
│   ├── ResultsView.tsx  # Agent conversation preview
│   ├── AgentDetails.tsx  # Agent information display
│   ├── Sections.tsx  # Section management
│   ├── SectionItem.tsx  # Individual section component
│   ├── SectionSaveModal.tsx  # Section save confirmation modal
│   └── AnimatedBackground.tsx  # Animated background component
├── context/           # React Context providers
│   └── AppContext.tsx
├── services/          # API services
│   └── api.ts
├── lib/              # Utility functions
│   ├── utils.ts
│   └── validation.ts
├── types/            # TypeScript type definitions
│   └── index.ts
├── App.tsx           # Main application component
└── main.tsx         # Application entry point
```

## 🚀 Available Scripts

 - `pnpm dev` - Start development server
 - `pnpm build` - Build for production
 - `pnpm preview` - Preview production build
 - `pnpm test` - Run unit tests with Jest
 - `pnpm lint` - Run ESLint

## 🧪 Testing

This project uses Jest with `ts-jest` and a `jsdom` environment.

- **Run all tests**: `pnpm test`
- **Watch mode**: `pnpm test -- --watch`
- **Coverage report**: `pnpm test -- --coverage` (output in `coverage/`)
- **Run a single file**: `pnpm test src/lib/utils.test.ts`

Conventions:
- **Location**: Tests live under `src/`
- **Naming**: `*.test.ts` or `*.test.tsx`
- **ESM + TypeScript**: Configured via `ts-jest` preset `default-esm`
- **Path alias**: Use `@/` to import from `src` (configured in `jest.config.cjs`)

## 🎨 UI Components

The application uses a comprehensive UI component library built on top of Radix UI primitives:

- **Button**: Versatile button component with multiple variants and states
- **Card**: Container component for content organization
- **Input**: Form input component with validation support
- **Textarea**: Multi-line text input component
- **Modal**: Overlay dialogs for user interactions
- **Toggle**: Switch component for boolean settings
- **Checkbox**: Checkbox component for form inputs
- **Status Indicator**: Visual status display for agents and operations
- **Draggable Section**: Reorderable section components with drag-and-drop
- **Validation Summary**: Error display component with detailed feedback
- **Error Message**: Individual error display with context
- **Separator**: Visual dividers for content organization

## 🔧 Development

### Adding New Components

1. Create your component in `src/components/` or `src/components/ui/` for reusable components
2. Use TypeScript interfaces for props
3. Follow the existing naming conventions
4. Add proper error handling and loading states
5. Include accessibility features and keyboard navigation

### Styling Guidelines

- Use Tailwind CSS classes for styling
- Follow the existing design system with professional cards and gradients
- Ensure responsive design for all screen sizes
- Maintain accessibility standards (WCAG 2.1)
- Use the `cn` utility for conditional classes
- Implement smooth animations and transitions

### State Management

The application uses a sophisticated state management approach:

- **AppContext**: Manages agents, sections, intents, and application state
- **TanStack React Query**: For server state management and caching
- **React Hook Form**: For form state management with validation
- **Local State**: For component-specific data and UI state
- **Loading States**: Comprehensive loading state management across all operations

### API Integration

The application includes a comprehensive API service layer:

- **Agent Operations**: Create, read, update, delete, and deploy agents
- **Section Management**: CRUD operations for conversation sections with ordering
- **Intent Management**: Full lifecycle management for conversation intents
- **Error Handling**: Centralized error management with user-friendly feedback
- **Loading States**: Sophisticated loading state management
- **Real-time Sync**: Automatic synchronization with backend state
- **Optimistic Updates**: Immediate UI updates with rollback on errors

## 📋 Key Features

### Agent Management
- Create agents with custom names, descriptions, and personalities
- Configure agent modes (text, audio), tone, personality, and gender
- Track agent status (draft, active, archived) with visual indicators
- Deploy agents for production use with deployment tracking
- Share agent configurations with unique IDs
- Edit existing agents with full CRUD operations

### Section Organization
- Group intents into logical conversation sections
- Reorder sections with drag-and-drop functionality
- Add section introductions and context
- Auto-expand sections for better UX
- Section save confirmation with success feedback
- Inline section creation and editing

### Intent Management
- Create conversation intents with questions and data extraction
- Configure mandatory vs optional data capture with checkboxes
- Order intents within sections
- Extract structured data from conversations
- Advanced field extraction with validation rules
- Inline intent creation and editing
- Batch intent creation when saving sections

### Results View
- Preview agent conversations with real-time simulation
- Test conversation flows with interactive interface
- View extracted data and responses
- Simulate different conversation scenarios
- Export conversation results

### Dashboard Features
- Overview of all agents with performance metrics
- Quick access to agent management functions
- Share functionality with agent ID copying
- Status indicators for agent states
- Performance tracking and analytics

### Form Management
- Tabbed interface for agent details and sections
- Comprehensive form validation with Zod schemas
- Real-time validation feedback
- Auto-save functionality for better UX
- Inline form editing for sections and intents
- Success modals and confirmation dialogs

### Animation & UX
- Animated backgrounds with gradient blobs
- Smooth page transitions with Framer Motion
- Loading animations and skeleton states
- Hover effects and micro-interactions
- Professional card-based design system
- Responsive design for all devices

## 🎯 Usage

1. **Create an Agent**: Use the conversation form to define your agent's personality and behavior
2. **Configure Agent Details**: Set name, description, mode, tone, personality, and gender
3. **Add Sections**: Organize your conversation into logical sections with introductions
4. **Create Intents**: Define specific conversation intents with data extraction rules
5. **Preview Results**: Test your agent's conversation flow in the results view
6. **Deploy**: Deploy your agent for production use
7. **Share**: Share your agent configuration with others

## 🔄 API Flow

The application follows a specific API integration flow:

1. **Agent Creation**: `POST /agents` - Creates agent with default configurations
2. **Section Creation**: `POST /agents/{agentId}/sections` - Creates sections under agents
3. **Intent Creation**: `POST /agents/{agentId}/sections/{sectionId}/intents` - Creates intents under sections
4. **Agent Deployment**: `POST /agents/{agentId}/deploy` - Deploys agent for production use

## 🎨 Design System

- **Professional Cards**: Rounded corners with subtle shadows and gradients
- **Color Scheme**: Blue, purple, and pink gradients with professional grays
- **Typography**: Clean, readable fonts with proper hierarchy
- **Spacing**: Consistent spacing using Tailwind's spacing scale
- **Animations**: Smooth transitions and micro-interactions
- **Icons**: Lucide React icons for consistency

Built with ❤️ using modern web technologies


