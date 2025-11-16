# MCQ Practice App

A comprehensive Multiple Choice Question (MCQ) practice platform built with React, tRPC, and Express. This application provides a complete solution for practicing MCQ questions with features like category-based filtering, difficulty levels, performance analytics, and an admin panel for question management.

## Features

### Core Features

- **Unlimited Practice Mode**: Practice as many questions as you want without any limits
- **Limited Practice Mode**: Choose specific number of questions (15, 30, 50, 100) for focused practice sessions
- **Random Question Selection**: Questions are randomly selected to ensure varied practice
- **Category System**: Organize questions into different categories (Programming, Web Development, Database, etc.)
- **Difficulty Levels**: Three difficulty levels - Easy, Medium, and Hard
- **Timer System**: Each question has a configurable time limit
- **Progress Tracking**: Real-time progress tracking during practice sessions
- **Instant Feedback**: Get immediate feedback on your answers with explanations
- **Performance Analytics**: Comprehensive analytics dashboard with accuracy tracking, category-wise performance, and difficulty-wise statistics
- **Dark Mode Support**: Switch between light and dark themes

### Admin Features

- **Admin Dashboard**: Comprehensive admin panel for managing questions and categories
- **Question CRUD**: Create, read, update, and delete questions
- **Category Management**: Create and manage question categories
- **JSON Import**: Bulk import questions from JSON files
- **User Management**: Admin role-based access control

### Technical Features

- **Type-Safe API**: Built with tRPC for end-to-end type safety
- **Modern UI**: Beautiful and responsive interface using shadcn/ui components
- **Authentication**: Secure OAuth-based authentication
- **Database**: MySQL/TiDB database with Drizzle ORM
- **Mobile Support**: Optimized for mobile devices and Termux

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, shadcn/ui
- **Backend**: Express 4, tRPC 11
- **Database**: MySQL (TiDB Cloud)
- **ORM**: Drizzle ORM
- **Authentication**: Manus OAuth
- **Type Safety**: TypeScript, Zod validation

## Quick Start

### Prerequisites

- Node.js 22.13.0 or higher
- pnpm package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mcq-practice-app
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up the database:
```bash
pnpm db:push
```

4. Start the development server:
```bash
pnpm dev
```

5. Open your browser and navigate to:
```
http://localhost:3000
```

### Termux Installation (Android)

For detailed instructions on running this app on Android using Termux, see [INSTALLATION.md](./INSTALLATION.md).

## Documentation

- **[Installation Guide](./INSTALLATION.md)**: Detailed installation instructions for all platforms including Termux
- **[Customization Guide](./CUSTOMIZATION.md)**: Step-by-step guide for customizing and extending the application
- **[Sample Questions](./sample-questions.json)**: Sample JSON file with 30 questions for testing

## Project Structure

```
mcq-practice-app/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utility functions and tRPC client
│   │   └── contexts/      # React contexts
│   └── public/            # Static assets
├── server/                # Backend Express application
│   ├── routers.ts         # tRPC router definitions
│   ├── db.ts              # Database helper functions
│   └── _core/             # Core server functionality
├── drizzle/               # Database schema and migrations
│   └── schema.ts          # Database schema definition
├── shared/                # Shared types and constants
└── docs/                  # Documentation
```

## Usage

### For Users

1. **Login**: Click the login button and authenticate using OAuth
2. **Start Practice**: Go to the Practice page and configure your session
3. **Choose Settings**:
   - Select practice mode (Unlimited or Limited)
   - Choose number of questions (for Limited mode)
   - Filter by category (optional)
   - Filter by difficulty (optional)
4. **Practice**: Answer questions and get instant feedback
5. **View Results**: See your performance summary after completing the session
6. **Track Progress**: Visit the Analytics page to view detailed performance statistics

### For Admins

1. **Access Admin Panel**: Click "Admin Panel" in the header (admin users only)
2. **Manage Categories**: Create, edit, or delete question categories
3. **Manage Questions**: Add, edit, or delete individual questions
4. **Bulk Import**: Import multiple questions from a JSON file

## JSON Import Format

To import questions, use the following JSON format:

```json
[
  {
    "question": "What is 2 + 2?",
    "optionA": "3",
    "optionB": "4",
    "optionC": "5",
    "optionD": "6",
    "correctAnswer": "B",
    "difficulty": "easy",
    "categoryId": 1,
    "explanation": "Basic addition: 2 + 2 = 4",
    "timeLimit": 30
  }
]
```

See [sample-questions.json](./sample-questions.json) for a complete example with 30 questions.

## Customization

The application is highly customizable. You can:

- Add new question fields
- Implement category hierarchy
- Create custom practice modes
- Add more difficulty levels
- Enhance analytics with charts
- Implement gamification features
- Add multi-language support

For detailed customization instructions, see [CUSTOMIZATION.md](./CUSTOMIZATION.md).

## Development

### Available Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Run database migrations
pnpm db:push

# Type checking
pnpm type-check

# Linting
pnpm lint
```

### Database Schema

The application uses the following main tables:

- **users**: User accounts and authentication
- **categories**: Question categories
- **questions**: MCQ questions with options and metadata
- **practiceSessions**: User practice session tracking
- **questionAttempts**: Individual question attempt records

## Deployment

### Using Manus Platform

1. Save a checkpoint in the project
2. Click the "Publish" button in the Management UI
3. Your application will be deployed with a public URL

### Manual Deployment

1. Build the application:
```bash
pnpm build
```

2. Deploy the `dist` directory to your hosting service

3. Set up environment variables on your hosting platform

## Performance

The application is optimized for performance:

- Efficient database queries with proper indexing
- Type-safe API calls with tRPC
- Optimistic updates for better UX
- Lazy loading of components
- Responsive design for all screen sizes

## Security

Security features include:

- OAuth-based authentication
- Role-based access control (admin/user)
- Protected API endpoints
- Input validation with Zod
- SQL injection prevention with Drizzle ORM
- XSS protection

## Browser Support

The application supports all modern browsers:

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Mobile Optimization

The app is fully optimized for mobile devices:

- Responsive design
- Touch-friendly interface
- Optimized for Termux on Android
- Fast loading times
- Minimal resource usage

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues and questions:

1. Check the documentation (INSTALLATION.md, CUSTOMIZATION.md)
2. Review the code comments
3. Check the browser console for errors
4. Verify your Node.js and pnpm versions

## Acknowledgments

Built with:
- [React](https://react.dev/)
- [tRPC](https://trpc.io/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Manus Platform](https://manus.im/)

## Roadmap

Future enhancements planned:

- [ ] Advanced analytics with charts
- [ ] Leaderboard system
- [ ] Achievement badges
- [ ] Study groups
- [ ] Question discussion forums
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Export results to PDF
- [ ] Spaced repetition algorithm
- [ ] AI-powered question generation

## Version History

- **v1.0.0** (2024): Initial release with core features

---

**Made with ❤️ using Manus AI**
