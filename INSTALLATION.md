# MCQ Practice App - Installation Guide

This comprehensive guide will help you set up and run the MCQ Practice App on your local machine, including Termux on Android devices.

## System Requirements

The application is designed to run on various platforms with minimal requirements:

- **Node.js**: Version 22.13.0 or higher
- **pnpm**: Package manager (included in the project)
- **Database**: MySQL or compatible database (TiDB Cloud provided by default)
- **Operating System**: Linux, macOS, Windows, or Android (via Termux)

## Installation Methods

### Method 1: Standard Installation (Desktop/Server)

#### Step 1: Clone or Download the Project

If you have Git installed:
```bash
git clone <repository-url>
cd mcq-practice-app
```

Or download and extract the project files to your desired location.

#### Step 2: Install Dependencies

The project uses pnpm as the package manager. Install all required dependencies:

```bash
pnpm install
```

This command will install both frontend and backend dependencies automatically.

#### Step 3: Database Setup

The application comes pre-configured with a cloud database. The database schema is already set up. To verify or update the database:

```bash
pnpm db:push
```

This command generates and applies database migrations based on the schema defined in `drizzle/schema.ts`.

#### Step 4: Start the Development Server

Run the development server:

```bash
pnpm dev
```

The application will start on `http://localhost:3000`. The server includes:
- Frontend development server with hot reload
- Backend API server
- tRPC endpoints
- OAuth authentication

#### Step 5: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

You should see the MCQ Practice App homepage.

### Method 2: Termux Installation (Android)

Termux is a powerful terminal emulator for Android that allows you to run Linux applications. Follow these steps to install and run the MCQ Practice App on your Android device.

#### Step 1: Install Termux

Download and install Termux from F-Droid (recommended) or Google Play Store:
- **F-Droid**: https://f-droid.org/en/packages/com.termux/
- **Google Play**: Search for "Termux"

#### Step 2: Update Termux Packages

Open Termux and update the package repository:

```bash
pkg update && pkg upgrade
```

Accept any prompts to continue with the updates.

#### Step 3: Install Required Packages

Install Node.js and Git:

```bash
pkg install nodejs git
```

Verify the installation:

```bash
node --version
npm --version
```

#### Step 4: Clone the Project

Navigate to your desired directory and clone the project:

```bash
cd ~
git clone <repository-url>
cd mcq-practice-app
```

Or if you have the project files, transfer them to your Android device and extract them in Termux's home directory.

#### Step 5: Install pnpm

Install pnpm globally:

```bash
npm install -g pnpm
```

#### Step 6: Install Project Dependencies

```bash
pnpm install
```

**Note**: This may take several minutes on mobile devices. Be patient and ensure you have a stable internet connection.

#### Step 7: Configure for Mobile

The project is already configured to work in Termux without Vite-specific issues. The development server is set to bind to all network interfaces.

#### Step 8: Start the Server

```bash
pnpm dev
```

#### Step 9: Access the Application

The server will start on port 3000. You can access it in several ways:

**Option 1: Local Access**
Open a browser on your Android device and navigate to:
```
http://localhost:3000
```

**Option 2: Network Access**
If you want to access from other devices on the same network:

1. Find your device's IP address in Termux:
```bash
ifconfig
```

Look for your WiFi interface (usually `wlan0`) and note the IP address (e.g., `192.168.1.100`).

2. Access from any device on the same network:
```
http://192.168.1.100:3000
```

#### Termux Tips

**Keep Termux Running**: Termux may be killed by Android's battery optimization. To prevent this:
1. Go to Android Settings → Apps → Termux
2. Disable battery optimization for Termux
3. Use a wake lock to keep the session active:
```bash
termux-wake-lock
```

**Stop the Server**: Press `Ctrl + C` in the Termux terminal.

**Run in Background**: To run the server in the background:
```bash
nohup pnpm dev > output.log 2>&1 &
```

**Check Running Processes**:
```bash
ps aux | grep node
```

## Environment Variables

The application uses environment variables for configuration. These are automatically managed by the Manus platform:

- `DATABASE_URL`: Database connection string
- `JWT_SECRET`: Session signing secret
- `VITE_APP_TITLE`: Application title
- `VITE_APP_LOGO`: Application logo URL
- OAuth configuration variables

You don't need to manually configure these variables. They are injected automatically by the platform.

## Database Management

### Viewing Database Schema

The database schema is defined in `drizzle/schema.ts`. It includes:

- **users**: User authentication and profiles
- **categories**: Question categories
- **questions**: MCQ questions with options and metadata
- **practiceSessions**: User practice session tracking
- **questionAttempts**: Individual question attempt records

### Updating Database Schema

If you modify the schema in `drizzle/schema.ts`, apply the changes:

```bash
pnpm db:push
```

This command:
1. Generates SQL migration files
2. Applies migrations to the database
3. Updates the database structure

### Accessing Database

You can access the database through:

1. **Management UI**: Available in the project dashboard
2. **Direct SQL**: Use the `DATABASE_URL` connection string with any MySQL client

## Troubleshooting

### Common Issues and Solutions

**Issue: Port 3000 is already in use**

Solution: Kill the process using port 3000 or use a different port:
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 pnpm dev
```

**Issue: Database connection failed**

Solution: Verify your internet connection and database credentials. The application requires an active internet connection to connect to the cloud database.

**Issue: pnpm command not found**

Solution: Install pnpm globally:
```bash
npm install -g pnpm
```

**Issue: Module not found errors**

Solution: Clear node_modules and reinstall:
```bash
rm -rf node_modules
pnpm install
```

**Issue: Termux server crashes on Android**

Solution: 
1. Increase memory limit in Termux
2. Close other apps to free up RAM
3. Disable battery optimization for Termux
4. Use a wake lock to prevent suspension

**Issue: Vite HMR not working in Termux**

Solution: The project is already configured to work in Termux. If you still face issues, restart the dev server.

## Development Commands

Here are the essential commands for development:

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

## Production Deployment

For production deployment, build the application:

```bash
pnpm build
```

The built files will be in the `dist` directory. You can deploy these files to any static hosting service or use the Manus platform's built-in deployment features.

To deploy using Manus:
1. Save a checkpoint in the project
2. Click the "Publish" button in the Management UI
3. Your application will be deployed with a public URL

## Next Steps

After successful installation:

1. **Login**: Access the application and login using OAuth
2. **Admin Access**: The project owner is automatically assigned admin role
3. **Add Categories**: Create question categories in the Admin Panel
4. **Import Questions**: Use the JSON import feature to bulk add questions
5. **Start Practicing**: Begin using the practice modes

For detailed usage instructions, refer to the [User Guide](./USER_GUIDE.md) and [Customization Guide](./CUSTOMIZATION.md).

## Support

If you encounter any issues not covered in this guide:

1. Check the application logs in the terminal
2. Review the browser console for frontend errors
3. Verify your Node.js and pnpm versions
4. Ensure all dependencies are installed correctly

For Termux-specific issues, consult the Termux documentation at https://wiki.termux.com/
