#!/bin/bash
set -e

echo "=== Cover Admin Setup ==="

# Check if Homebrew is installed
if ! command -v brew &>/dev/null; then
  echo "Installing Homebrew..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  eval "$(/opt/homebrew/bin/brew shellenv)"
fi

# Install Node.js via nvm or brew
if ! command -v node &>/dev/null; then
  echo "Installing Node.js..."
  if command -v brew &>/dev/null; then
    brew install node
  else
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm install --lts
    nvm use --lts
  fi
fi

echo "Node.js: $(node -v)"
echo "npm: $(npm -v)"

# Install dependencies
cd "$(dirname "$0")"
npm install

echo ""
echo "=== Готово! ==="
echo "Запустить: npm run dev"
echo "Открыть:   http://localhost:3777"
