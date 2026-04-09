# PiDesk

Always-on personal dashboard and AI assistant for Raspberry Pi 5.

## Development Setup

### Prerequisites
- Node.js 20 LTS
- Python 3.11+

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://localhost:5173` in your browser.
