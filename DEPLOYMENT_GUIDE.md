# Deployment Guide

Complete guide for deploying the Multi-Warehouse Marketplace platform to production.

## Prerequisites

- Node.js 18+ runtime
- MySQL 5.7+ or compatible database (TiDB, MariaDB)
- Environment variables configured
- Domain name (optional, for custom domains)

## Environment Variables

Create a `.env` file with the following variables:

```bash
# Database
DATABASE_URL=mysql://user:password@host:3306/marketplace

# OAuth
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# JWT
JWT_SECRET=your_jwt_secret_key

# Owner Info
OWNER_NAME=Your Name
OWNER_OPEN_ID=your_open_id

# Manus APIs
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your_api_key

# Frontend
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your_website_id

# App Configuration
VITE_APP_TITLE=Multi-Warehouse Marketplace
VITE_APP_LOGO=/logo.png
```

## Build Process

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Generate Database Migrations
```bash
pnpm drizzle-kit generate
```

### 3. Apply Migrations
```bash
pnpm drizzle-kit migrate
```

### 4. Seed Data (Optional)
```bash
npx tsx server/seed-warehouses.ts
```

### 5. Build for Production
```bash
pnpm build
```

This creates:
- `dist/` - Compiled server code
- `client/dist/` - Built frontend assets

### 6. Start Server
```bash
pnpm start
```

The server will start on `http://localhost:3000` (or configured port).

## Cloud Deployment

### Manus Platform (Recommended)

1. **Connect Repository**
   - Push code to GitHub
   - Connect repository in Manus dashboard

2. **Configure Environment**
   - Set environment variables in Manus settings
   - Configure custom domain if needed

3. **Deploy**
   - Click "Publish" in Management UI
   - Platform automatically builds and deploys

### Railway

1. **Create Project**
   ```bash
   railway init
   ```

2. **Add MySQL Plugin**
   - Add MySQL from Railway marketplace
   - Link to project

3. **Configure Environment**
   - Set `DATABASE_URL` from MySQL plugin
   - Add other required environment variables

4. **Deploy**
   ```bash
   railway up
   ```

### Render

1. **Create Web Service**
   - Connect GitHub repository
   - Select Node.js environment

2. **Add MySQL Database**
   - Create MySQL database instance
   - Link to web service

3. **Configure Build & Start Commands**
   - Build: `pnpm install && pnpm build`
   - Start: `pnpm start`

4. **Set Environment Variables**
   - Add all required variables in Render dashboard

5. **Deploy**
   - Render automatically deploys on push

### Heroku

1. **Create App**
   ```bash
   heroku create your-app-name
   ```

2. **Add MySQL Add-on**
   ```bash
   heroku addons:create cleardb:ignite
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set DATABASE_URL=your_database_url
   heroku config:set JWT_SECRET=your_secret
   # ... set other variables
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

## Database Setup

### MySQL Connection

Ensure your MySQL connection string is in the format:
```
mysql://username:password@host:port/database_name
```

### Initial Setup

1. Create database:
   ```sql
   CREATE DATABASE marketplace;
   ```

2. Run migrations:
   ```bash
   pnpm drizzle-kit migrate
   ```

3. Seed warehouses (optional):
   ```bash
   npx tsx server/seed-warehouses.ts
   ```

## SSL/TLS Certificate

For production, ensure HTTPS is enabled:

- **Manus Platform**: Automatically provided
- **Railway/Render/Heroku**: Automatically provided
- **Custom Server**: Use Let's Encrypt or your certificate provider

## Performance Optimization

### Database Indexes

Indexes are automatically created on:
- `users.openId`
- `products.slug`
- `orders.customerId`
- `orders.warehouseId`
- `inventory.warehouseId`
- `inventory.productId`

### Caching

Implement caching for:
- Product listings (5 minutes)
- Warehouse data (1 hour)
- Category data (1 hour)

### CDN

Configure CDN for:
- Static assets (`/manus-storage/*`)
- Frontend build files

## Monitoring & Logging

### Application Logs

Logs are available in:
- `.manus-logs/devserver.log` - Server startup and requests
- `.manus-logs/browserConsole.log` - Client-side errors
- `.manus-logs/networkRequests.log` - API requests
- `.manus-logs/sessionReplay.log` - User interactions

### Error Tracking

Set up error tracking service:
- Sentry
- Rollbar
- LogRocket

### Performance Monitoring

Monitor key metrics:
- Response time
- Error rate
- Database query performance
- Memory usage

## Backup & Recovery

### Database Backups

Create regular backups:
```bash
# MySQL backup
mysqldump -u user -p database_name > backup.sql

# Restore
mysql -u user -p database_name < backup.sql
```

### File Backups

Backup storage files:
- `/manus-storage/` directory
- Environment configuration

## Security Checklist

- [ ] Change default passwords
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set up rate limiting
- [ ] Enable CORS properly
- [ ] Validate all user inputs
- [ ] Use environment variables for secrets
- [ ] Enable database backups
- [ ] Set up monitoring and alerts
- [ ] Regular security audits

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Verify DATABASE_URL is correct and MySQL is running.

### Migration Failed
```
Error: Migration file not found
```
**Solution**: Run `pnpm drizzle-kit generate` before migrations.

### Build Fails
```
Error: Cannot find module
```
**Solution**: Run `pnpm install` and ensure all dependencies are installed.

### Server Won't Start
```
Error: Port 3000 already in use
```
**Solution**: Change port in environment or kill existing process.

## Scaling

### Horizontal Scaling

For multiple instances:
1. Use load balancer (nginx, HAProxy)
2. Share database connection
3. Use session store (Redis) for distributed sessions

### Vertical Scaling

Increase resources:
- CPU cores
- RAM
- Storage capacity

## Maintenance

### Regular Tasks

- Monitor error rates
- Review performance metrics
- Update dependencies
- Backup database
- Check disk space
- Review security logs

### Update Process

1. Test updates in staging
2. Create database backup
3. Deploy to production
4. Monitor for errors
5. Rollback if needed

## Support

For deployment issues:
- Check logs in `.manus-logs/`
- Review error messages
- Contact platform support
- Check documentation

---

**Last Updated**: June 2026
