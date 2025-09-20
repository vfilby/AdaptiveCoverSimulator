# Adaptive Cover Simulator

A real-time web application for simulating adaptive window cover behavior based on sun position and weather conditions. This tool helps visualize how smart window covers respond to changing solar conditions throughout the day.

## Features

- **Real-time Sun Position**: Accurate solar calculations based on geographic location and time
- **Interactive Day Simulation**: Drag a slider to scrub through any 24-hour period
- **Multiple Cover Types**: Support for blinds, awnings, and tilt covers
- **Geolocation Integration**: Automatic location detection with timezone support
- **Real-time Updates**: WebSocket-based live updates of cover positions
- **Climate Integration**: Temperature and presence-based adjustments
- **Interactive Visualization**: Sun path and field-of-view visualization

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **WebSockets** - Real-time bidirectional communication
- **Astral** - Accurate astronomical calculations
- **Pydantic** - Data validation and serialization

### Frontend
- **React 18** - Modern UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn/ui** - Beautiful component library
- **Lucide React** - Icon library

## Project Structure

```
AdaptiveCoverSimulator/
├── backend/                 # Python FastAPI backend
│   ├── core/               # Core calculation logic
│   ├── models/             # Pydantic data models
│   ├── websocket/          # WebSocket management
│   └── main.py             # FastAPI application
├── frontend/               # React TypeScript frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions
│   │   └── types/          # TypeScript definitions
│   └── public/             # Static assets
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000

## Usage

1. **Set Location**: Use "Use Current Location" or manually enter coordinates
2. **Configure Window**: Set window orientation and field of view
3. **Choose Cover Type**: Select from blind, awning, or tilt options
4. **Simulate Day**: Drag the time slider to see cover behavior throughout the day
5. **Manual Control**: Switch to manual mode to test specific sun positions

## API Endpoints

- `GET /api/config` - Get current configuration
- `POST /api/config` - Update configuration
- `GET /api/sun-position` - Get current sun position
- `POST /api/sun-position/time` - Update sun position by timestamp
- `POST /api/sun-times` - Get sunrise/sunset times for a date
- `WebSocket /ws` - Real-time updates

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Generated with Claude Code

🤖 This project was developed with assistance from [Claude Code](https://claude.ai/code)

Co-Authored-By: Claude <noreply@anthropic.com>
