# Deploy crypto.selenax.win to Hostinger VPS

## Package Created
- `crypto-selenax-deploy-20251229.tar.gz` (1.4MB)
- Contains all latest changes (price formatting, Tawk widget, trending filters)

## Deployment Steps

### 1. Upload to VPS via Hostinger File Manager

1. Log into **Hostinger hPanel**
2. Go to **VPS → File Manager**
3. Navigate to `/var/www/`
4. Create new folder: `crypto-selenax`
5. Upload `crypto-selenax-deploy-20251229.tar.gz` to this folder

### 2. SSH into VPS

Use Hostinger's **Browser SSH** or terminal:

```bash
# Extract the package
cd /var/www/crypto-selenax
tar -xzf crypto-selenax-deploy-20251229.tar.gz

# Install Node.js and pnpm (if not installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pnpm

# Install dependencies
pnpm install

# Build production
cd apps/web
pnpm build

# Install PM2 (process manager)
sudo npm install -g pm2

# Start the application on port 3001
PORT=3001 pm2 start npm --name "crypto-selenax" -- start

# Save PM2 configuration
pm2 save
pm2 startup
```

### 3. Configure Nginx (Reverse Proxy)

Create nginx config:

```bash
sudo nano /etc/nginx/sites-available/crypto.selenax.win
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name crypto.selenax.win;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/crypto.selenax.win /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. Update DNS

Point `crypto.selenax.win` to your VPS IP address:
- Go to your domain registrar (Cloudflare)
- Update A record: `crypto` → `YOUR_VPS_IP`

### 5. Enable HTTPS (Optional but Recommended)

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d crypto.selenax.win
```

## Your VPS IP Address
Find it in: Hostinger → VPS → Overview

## Commands to Manage

```bash
# View logs
pm2 logs crypto-selenax

# Restart application
pm2 restart crypto-selenax

# Stop application
pm2 stop crypto-selenax

# Check status
pm2 status
```

## Notes

- This deploys SEPARATELY from tradingcommandcenter.cloud
- Runs on port 3001 (tradingcommandcenter.cloud uses different port)
- Both sites can run simultaneously without conflicts
