# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js v18+
- Docker (optional for local testing)
- Git

### Local Development

```bash
# 1. Clone and navigate
git clone https://github.com/yourusername/devops-intern-project.git
cd devops-intern-project

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev

# 4. Open browser
# Navigate to http://localhost:5173
```

### Build & Test

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Check code quality
npm run lint
```

---

## 🐳 Docker Quick Start

### Local Testing

```bash
# Build Docker image
docker build -t devops-intern:latest .

# Run container
docker run -d -p 80:80 --name devops-con devops-intern:latest

# Test
curl http://localhost/

# View logs
docker logs -f devops-con

# Stop container
docker stop devops-con
docker rm devops-con
```

### Using Docker Compose

```bash
# Start
docker-compose up -d

# Stop
docker-compose down
```

---

## 📋 Cheat Sheet

### Development Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server (port 5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run linter checks |

### Git Commands

| Command | Purpose |
|---------|---------|
| `git clone` | Clone repository |
| `git add .` | Stage all changes |
| `git commit -m "msg"` | Create commit |
| `git push` | Push to remote |
| `git pull` | Fetch latest changes |

### Docker Commands

| Command | Purpose |
|---------|---------|
| `docker build -t name .` | Build image |
| `docker run -d -p 80:80 name` | Run container |
| `docker ps` | List running containers |
| `docker logs name` | View container logs |
| `docker stop name` | Stop container |

### Deployment

| Step | Command |
|------|---------|
| 1. Push code | `git push origin main` |
| 2. Monitor | Go to GitHub Actions tab |
| 3. Verify | Visit http://your-domain |

---

## 📁 Project Structure

```
devops-intern-project/
├── src/                 # Source code
│   ├── App.jsx         # Main component
│   ├── App.css         # Styles
│   └── main.jsx        # Entry point
├── public/             # Static assets
├── Dockerfile          # Container config
├── package.json        # Dependencies
├── vite.config.js      # Build config
├── SETUP.md            # Detailed setup
├── DEPLOYMENT.md       # Deployment guide
├── ARCHITECTURE.md     # System design
└── QUICKSTART.md       # This file
```

---

## 🔧 Common Tasks

### Add a dependency
```bash
npm install package-name
```

### Update dependencies
```bash
npm update
npm audit fix
```

### Create a feature
```bash
git checkout -b feature/my-feature
# Make changes
git commit -am "feat: description"
git push origin feature/my-feature
```

### Deploy changes
```bash
git push origin main
# GitHub Actions automatically deploys
```

### Rollback deployment
```bash
# Revert last commit
git revert HEAD
git push origin main

# Or reset to previous state
git reset --hard <commit-hash>
git push -f origin main
```

---

## 🆘 Troubleshooting

### Port already in use?
```bash
# Kill process on port 5173 (Linux/macOS)
lsof -ti:5173 | xargs kill -9

# On Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Dependencies not installing?
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Docker build fails?
```bash
docker build --no-cache -t devops-intern:latest .
```

### Health check fails?
```bash
# Check if Nginx is serving files
docker exec devops-con curl localhost/

# Check logs
docker logs devops-con
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **SETUP.md** | Complete local setup guide |
| **DEPLOYMENT.md** | Production deployment procedures |
| **ARCHITECTURE.md** | System design and components |
| **QUICKSTART.md** | This quick reference guide |

---

## 🌐 Useful Links

- [Project Repository](https://github.com/yourusername/devops-intern-project)
- [GitHub Actions Workflow](https://github.com/yourusername/devops-intern-project/actions)
- [Vite Documentation](https://vite.dev/)
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)

---

## ❓ Next Steps

1. **For local development**: Start with `npm run dev`
2. **For deployment**: Read `DEPLOYMENT.md`
3. **For system design**: Read `ARCHITECTURE.md`
4. **For detailed setup**: Read `SETUP.md`

---

**Happy coding! 🎉**
