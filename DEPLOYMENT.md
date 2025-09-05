# Backend Deployment Guide

## 🚀 Production Deployment on VPS

### Prerequisites
- Node.js 18+ installed on your VPS
- MongoDB database (local or cloud)
- PM2 for process management (recommended)

### 1. Prepare for Deployment

#### Build the project locally (optional):
```bash
npm run build
```

#### Or build on the VPS after deployment:
```bash
npm install
npm run build
```

### 2. Environment Setup

Create a `.env` file on your VPS with:
```env
# Database
DATABASE_URL="mongodb://username:password@localhost:27017/ecommerce"

# JWT Secret
JWT_SECRET="your-super-secure-jwt-secret-key-here"

# Server Configuration
PORT=3000
NODE_ENV=production

# CORS Origins (your mobile app and admin domains)
CORS_ORIGINS="http://localhost:3000,https://yourdomain.com"
```

### 3. Deployment Commands

#### Basic deployment:
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Build TypeScript to JavaScript
npm run build

# Start the server
npm start
```

#### With PM2 (Recommended for production):
```bash
# Install PM2 globally
npm install -g pm2

# Install dependencies and build
npm install
npm run build

# Start with PM2
pm2 start dist/index.js --name "ecommerce-backend"

# Save PM2 process list
pm2 save

# Setup PM2 to restart on system reboot
pm2 startup
```

### 4. Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run seed` - Seed the database with sample data

### 5. VPS Setup Commands

```bash
# Clone your repository
git clone <your-repo-url>
cd ecommerce/backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
nano .env  # Edit with your production values

# Build the project
npm run build

# Start the server
npm start
```

### 6. Database Setup

#### If using MongoDB on the same VPS:
```bash
# Install MongoDB
sudo apt update
sudo apt install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Create database and user
mongo
use ecommerce
db.createUser({
  user: "ecommerce_user",
  pwd: "your_password",
  roles: [{ role: "readWrite", db: "ecommerce" }]
})
```

#### Update your DATABASE_URL in .env:
```env
DATABASE_URL="mongodb://ecommerce_user:your_password@localhost:27017/ecommerce"
```

### 7. Process Management with PM2

```bash
# Start the application
pm2 start dist/index.js --name ecommerce-backend

# Monitor processes
pm2 status
pm2 logs ecommerce-backend

# Restart application
pm2 restart ecommerce-backend

# Stop application
pm2 stop ecommerce-backend

# Delete process from PM2
pm2 delete ecommerce-backend
```

### 8. Nginx Setup (Optional)

If you want to use Nginx as a reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 9. SSL Setup with Let's Encrypt (Optional)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 10. Mobile App Configuration

Update your mobile app's API URL to point to your VPS:

In `mobile-app-customer/.env`:
```env
EXPO_PUBLIC_API_URL=http://your-vps-ip:3000
# or
EXPO_PUBLIC_API_URL=https://your-domain.com
```

---

## 🛠️ Troubleshooting

### Common Issues:

1. **Port already in use:**
   ```bash
   sudo lsof -i :3000
   sudo kill -9 <PID>
   ```

2. **Permission denied:**
   ```bash
   sudo chown -R $USER:$USER /path/to/your/app
   ```

3. **MongoDB connection issues:**
   - Check MongoDB service: `sudo systemctl status mongodb`
   - Verify DATABASE_URL in .env
   - Check MongoDB logs: `sudo journalctl -u mongodb`

4. **Build errors:**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Clear TypeScript cache: `rm -rf dist && npm run build`

---

## 📝 Quick Deployment Checklist

- [ ] VPS setup with Node.js 18+
- [ ] MongoDB installed and configured
- [ ] Repository cloned
- [ ] .env file configured
- [ ] Dependencies installed (`npm install`)
- [ ] Project built (`npm run build`)
- [ ] Database seeded (`npm run seed`)
- [ ] Server started (`npm start` or PM2)
- [ ] Mobile app API URL updated
- [ ] Firewall configured (port 3000 or 80/443)
- [ ] SSL certificate installed (optional)

Your backend will be accessible at `http://your-vps-ip:3000` or your custom domain.
