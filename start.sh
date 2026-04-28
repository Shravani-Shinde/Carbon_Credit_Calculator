#!/bin/bash
# Carbon Emission Calculator - Start Script

echo ""
echo "🌿 Carbon Emission Calculator - Starting..."
echo "============================================"

# Start Flask backend
echo ""
echo "▶ Starting Flask backend on http://localhost:5000 ..."
cd "$(dirname "$0")/backend"

if [ ! -f "carbon.db" ]; then
  echo "  Initializing database with seed data..."
fi

pip install -r requirements.txt -q --break-system-packages 2>/dev/null

python app.py &
FLASK_PID=$!
echo "  Flask PID: $FLASK_PID"

sleep 2

# Start React frontend
echo ""
echo "▶ Starting React frontend on http://localhost:5173 ..."
cd "$(dirname "$0")/frontend"

npm install -q 2>/dev/null

npm run dev &
VITE_PID=$!
echo "  Vite PID: $VITE_PID"

echo ""
echo "============================================"
echo "✅ Both servers running!"
echo ""
echo "  Frontend : http://localhost:5173"
echo "  Backend  : http://localhost:5000"
echo ""
echo "  Demo Accounts:"
echo "  ┌─────────────────────────────────────────────────────┐"
echo "  │ Role         │ Email                  │ Password    │"
echo "  ├─────────────────────────────────────────────────────┤"
echo "  │ Admin        │ admin@carbon.gov       │ admin123    │"
echo "  │ General User │ rahul@gmail.com        │ user123     │"
echo "  │ General User │ priya@gmail.com        │ user123     │"
echo "  │ Organization │ eco@tatamotors.com     │ org123      │"
echo "  │ Organization │ csr@infosys.com        │ org123      │"
echo "  │ Analyst      │ analyst@enviro.in      │ analyst123  │"
echo "  │ Authority    │ authority@cpcb.gov.in  │ auth123     │"
echo "  └─────────────────────────────────────────────────────┘"
echo ""
echo "  Press Ctrl+C to stop both servers"
echo "============================================"

# Wait and cleanup on exit
trap "echo ''; echo 'Stopping servers...'; kill $FLASK_PID $VITE_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
