# Setup Guide - DevOps Intern Project

## Table of Contents
- [System Requirements](#system-requirements)
- [Local Development Setup](#local-development-setup)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Development Workflow](#development-workflow)
- [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**: v2.30.0 or higher
- **Docker**: v20.10+ (for containerization and deployment)
- **Docker Compose**: v2.0+ (optional, for local testing)

### Recommended Setup
- **OS**: Linux (Ubuntu 20.04+), macOS (12+), or Windows with WSL2
- **Node.js**: v20.x LTS or v22.x
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 2GB minimum for development

### Verify Installation

```bash
# Check Node.js version
node --version  # Should be v18.0.0 or higher

# Check npm version
npm --version   # Should be v9.0.0 or higher

# Check Git version
git --version   # Should be v2.30.0 or higher

# Check Docker (if using containerization)
docker --version
docker run hello-world
```

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/devops-intern-project.git
cd devops-intern-project
```

### 2. Install Dependencies

```bash
# Install all project dependencies
npm install

# Verify installation
npm list
```

### 3. Environment Configuration

Create a `.env.local` file in the project root (optional for development):

```bash
# .env.local
VITE_API_URL=http://localhost:5173
VITE_ENVIRONMENT=development
```

### 4. Start Development Server

```bash
# Start the Vite development server with HMR (Hot Module Replacement)
npm run dev

# Output should show:
# VITE v8.4.3  ready in 234 ms
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help
```

Access the application at: **http://localhost:5173**

### 5. Build for Production

```bash
# Create an optimized production build
npm run build

# Output directory: ./dist/
# Build artifacts are ready for deployment
```

### 6. Preview Production Build

```bash
# Test the production build locally
npm run preview

# This will serve the built files and show the preview URL
```

---

## Project Structure

```
devops-intern-project/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions CI/CD pipeline
├── public/
│   ├── favicon.svg                 # Favicon
│   └── icons.svg                   # SVG icons sprite
├── src/
│   ├── App.jsx                     # Main React component
│   ├── App.css                     # App styles
│   ├── index.css                   # Global styles
│   ├── main.jsx                    # React entry point
│   └── assets/                     # Static assets
│       ├── react.svg
│       ├── vite.svg
│       └── hero.png
├── .gitignore                      # Git ignore rules
├── .oxlintrc.json                  # Oxlint configuration
├── Dockerfile                      # Docker container configuration
├── index.html                      # HTML entry point
├── package.json                    # NPM dependencies and scripts
├── package-lock.json               # Dependency lock file
├── vite.config.js                  # Vite configuration
├── SETUP.md                        # This file
├── DEPLOYMENT.md                   # Deployment guide
└── README.md                       # Project README
```

---

## Configuration

### Vite Configuration (vite.config.js)

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
```

### Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",                      // Start dev server
    "build": "vite build",              // Build for production
    "preview": "vite preview",          // Preview production build
    "lint": "oxlint"                    // Run linter
  }
}
```

### Oxlint Configuration (.oxlintrc.json)

Configuration for JavaScript linting rules. Default configuration is included; modify as needed for your coding standards.

---

## Development Workflow

### 1. Creating Features

```bash
# Create a feature branch
git checkout -b feature/new-feature

# Make your changes
# npm run dev to test locally

# Commit your changes
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature
```

### 2. Code Quality Checks

```bash
# Run the linter before committing
npm run lint

# Fix linting issues automatically (if supported)
npm run lint -- --fix
```

### 3. Local Testing

```bash
# Development testing with hot reload
npm run dev

# Production build testing
npm run build
npm run preview
```

### 4. Git Workflow

```bash
# Pull latest changes
git pull origin main

# View status
git status

# Stage changes
git add .

# Commit with descriptive message
git commit -m "type: description"

# Push changes
git push origin feature/branch-name
```

**Commit Message Format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Test additions
- `chore:` - Maintenance tasks

---

## Troubleshooting

### Issue: `npm install` fails

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and lock file
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install
```

### Issue: Port 5173 already in use

```bash
# Kill process on port 5173 (Linux/macOS)
lsof -ti:5173 | xargs kill -9

# On Windows, use Task Manager or:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Issue: Build fails

```bash
# Check Node version compatibility
node --version

# Try clearing Vite cache
rm -rf node_modules/.vite

# Reinstall and rebuild
npm install
npm run build
```

### Issue: Git authentication fails

```bash
# Configure git user
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Generate SSH key (if using SSH)
ssh-keygen -t rsa -b 4096
cat ~/.ssh/id_rsa.pub  # Add this to GitHub
```

### Issue: HMR not working in development

```bash
# Check if Vite server is running on correct port
# Try accessing with explicit IP address
http://<your-ip>:5173

# Or restart the dev server
# Stop (Ctrl+C) and run again
npm run dev
```

---

## Best Practices

1. **Always test locally before pushing**
   ```bash
   npm run dev        # Test in development
   npm run build      # Test production build
   npm run lint       # Check code quality
   ```

2. **Keep dependencies updated**
   ```bash
   npm outdated       # Check for updates
   npm update         # Update packages
   ```

3. **Use meaningful commit messages**
   ```bash
   git commit -m "feat: implement user authentication"
   ```

4. **Review changes before committing**
   ```bash
   git diff           # View all changes
   git status         # Check staged files
   ```

5. **Keep node_modules out of version control**
   - Ensure `.gitignore` includes `node_modules`
   - Share `package.json` and `package-lock.json`

---

## Next Steps

After setup:
1. Read [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment procedures
2. Check [README.md](./README.md) for project overview
3. Review the GitHub Actions workflow in `.github/workflows/deploy.yml`
4. Set up Docker for local containerization testing

---

## Support & Resources

- **Vite Documentation**: https://vite.dev/
- **React Documentation**: https://react.dev/
- **Node.js Documentation**: https://nodejs.org/docs/
- **Docker Documentation**: https://docs.docker.com/
- **GitHub Actions**: https://docs.github.com/en/actions

---

**Last Updated**: December 17, 2024
**Project Version**: 0.0.0
