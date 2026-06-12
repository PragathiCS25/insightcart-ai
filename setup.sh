#!/bin/bash
echo "🚀 Setting up InsightCart AI..."

# Copy env files
cp .env.example .env
cp ml/.env.example ml/.env
echo "✅ .env files created — add your ANTHROPIC_API_KEY to .env and ml/.env"

# Install Node dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Install Python dependencies
echo "🐍 Setting up Python environment..."
cd ml
python3 -m venv venv
source venv/bin/activate 2>/dev/null || venv\Scripts\activate
pip install -r requirements.txt
echo "🤖 Training ML models..."
python train_models.py
cd ..

# Install React dependencies
echo "⚛️  Installing React dependencies..."
cd client
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "▶  To run the project:"
echo "   Terminal 1: cd ml && source venv/bin/activate && uvicorn main:app --port 8001 --reload"
echo "   Terminal 2: npm run seed && npm run dev"
echo "   Terminal 3: cd client && npm start"
echo ""
echo "🌐 Dashboard: http://localhost:3000"
