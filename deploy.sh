#!/usr/bin/env bash
set -e

# Simple deploy script for Ubuntu VPS
# Usage: sudo ./deploy.sh [--repo <git-url>] [--dir <path>] [--domain your.domain.tld]

REPO_URL=""
TARGET_DIR="/opt/wwe_bot"
DOMAIN=""

while [[ "$#" -gt 0 ]]; do
  case $1 in
    --repo) REPO_URL="$2"; shift 2 ;;
    --dir) TARGET_DIR="$2"; shift 2 ;;
    --domain) DOMAIN="$2"; shift 2 ;;
    *) echo "Unknown arg: $1"; exit 1 ;;
  esac
done

if [[ $EUID -ne 0 ]]; then
  echo "Please run as root or with sudo: sudo ./deploy.sh ..." >&2
  exit 1
fi

echo "Deploying to $TARGET_DIR"

apt update && apt upgrade -y
apt install -y curl git build-essential nginx certbot python3-certbot-nginx

# Install Node 18.x
if ! command -v node >/dev/null 2>&1 || [[ $(node -v) != v18* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
  apt install -y nodejs
fi

# Clone or update repo
if [ -d "$TARGET_DIR/.git" ]; then
  echo "Repository exists, pulling latest..."
  cd "$TARGET_DIR"
  git pull || true
else
  if [ -z "$REPO_URL" ]; then
    echo "No --repo provided and target dir missing. Copy your project to $TARGET_DIR or provide --repo <git-url>." >&2
    exit 1
  fi
  git clone "$REPO_URL" "$TARGET_DIR"
fi

cd "$TARGET_DIR"

# Create .env from example if missing
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo ".env created from .env.example — please edit it with your keys before continuing:"
    echo "  nano .env"
    read -p "Press Enter after editing .env (or Ctrl+C to abort)..."
  else
    echo ".env.example not found. Creating minimal .env"
    cat > .env <<EOF
BOT_TOKEN=
MONGO_URI=mongodb://localhost:27017/wwe_bot
OPENAI_API_KEY=
OPENAI_VISION_URL=
EOF
    echo "Edit .env and fill keys: BOT_TOKEN, MONGO_URI, OPENAI_API_KEY, OPENAI_VISION_URL"
    read -p "Press Enter after editing .env (or Ctrl+C to abort)..."
  fi
fi

echo "Installing npm dependencies..."
npm install --production

echo "Installing pm2 and starting app..."
npm install -g pm2
pm2 start npm --name wwe_bot -- start
pm2 save
pm2 startup systemd -u $(logname) --hp /home/$(logname) || true

if [ -n "$DOMAIN" ]; then
  echo "Setting up nginx proxy for domain $DOMAIN"
  # Create simple nginx conf
  CONF="/etc/nginx/sites-available/wwe_bot"
  cat > $CONF <<NGCONF
server {
    listen 80;
    server_name $DOMAIN;

    location / {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGCONF
  ln -sf $CONF /etc/nginx/sites-enabled/wwe_bot
  nginx -t && systemctl reload nginx

  echo "Obtaining TLS certificate with certbot..."
  certbot --nginx -d $DOMAIN --non-interactive --agree-tos -m admin@$DOMAIN || true

  # If BOT_TOKEN is set, attempt to register webhook
  BOT_TOKEN=$(grep -E '^BOT_TOKEN=' .env | cut -d'=' -f2-)
  if [ -n "$BOT_TOKEN" ]; then
    echo "Registering Telegram webhook to https://$DOMAIN/telegram-webhook"
    curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook" -F "url=https://$DOMAIN/telegram-webhook"
  else
    echo "BOT_TOKEN not found in .env; skipping webhook registration."
  fi
fi

echo "Deployment finished. Check 'pm2 logs wwe_bot' for bot output." 
