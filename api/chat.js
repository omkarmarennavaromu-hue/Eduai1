const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Secret key for JWT (in production this would be in environment variables)
const JWT_SECRET = 'omkar-ai-super-secret-key-2026-dashboard';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '/')));

// Mock user database (hardcoded for demo)
const VALID_USERS = [
    { username: 'student', password: 'learn', name: 'Alex Chen' },
    { username: 'teacher', password: 'teach123', name: 'Dr. Rivera' },
    { username: 'demo', password: 'demo123', name: 'Demo User' }
];

// Mock dashboard data generator (dynamic but consistent per user)
function generateDashboardData(username) {
    // Different data based on username for variety
    const userSpecific = {
        'student': {
            progress: 68,
            streak: 12,
            weakTopics: ['Calculus Integration', 'Quantum Mechanics Basics', 'Essay Structuring'],
            recommendations: [
                'Complete "Integration by Parts" module (15 min)',
                'Review weak topics: Calculus flashcards',
                'Take a short quiz on Modern Physics'
            ],
            subjects: [
                { name: 'Mathematics', progress: 72 },
                { name: 'Physics', progress: 54 },
                { name: 'English Literature', progress: 81 },
                { name: 'Computer Science', progress: 65 }
            ]
        },
        'teacher': {
            progress: 92,
            streak: 28,
            weakTopics: ['Advanced JavaScript Patterns', 'Curriculum Design'],
            recommendations: [
                'Review student submissions (12 pending)',
                'Update course materials for Web Dev',
                'Schedule office hours for this week'
            ],
            subjects: [
                { name: 'Web Development', progress: 95 },
                { name: 'Data Structures', progress: 88 },
                { name: 'Pedagogy', progress: 93 }
            ]
        },
        'demo': {
            progress: 45,
            streak: 4,
            weakTopics: ['HTML/CSS Layouts', 'JavaScript Arrays', 'Responsive Design'],
            recommendations: [
                'Start "CSS Grid & Flexbox" module',
                'Practice array methods (5 exercises)',
                'Build a mini project: responsive card component'
            ],
            subjects: [
                { name: 'Frontend Basics', progress: 48 },
                { name: 'JavaScript Core', progress: 38 },
                { name: 'UI/UX Principles', progress: 52 }
            ]
        }
    };

    // Default fallback for any username
    const defaultData = {
        progress: 57,
        streak: 7,
        weakTopics: ['Time Management', 'Note-taking Strategies'],
        recommendations: [
            'Set daily study goal: 30 minutes',
            'Review past quiz mistakes',
            'Join study group session (Thursday)'
        ],
        subjects: [
            { name: 'Mathematics', progress: 60 },
            { name: 'Science', progress: 55 },
            { name: 'Language Arts', progress: 70 }
        ]
    };

    const data = userSpecific[username] || defaultData;

    // Add some dynamic freshness (slight variations)
    return {
        progress: data.progress,
        streak: data.streak,
        weakTopics: data.weakTopics,
        recommendations: data.recommendations,
        subjects: data.subjects,
        lastUpdated: new Date().toISOString(),
        username: username
    };
}

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token.' });
        }
        req.user = user;
        next();
    });
}

// ==================== API ENDPOINTS ====================

// POST /api/login - Mock authentication
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }

    // Find user in mock database
    const user = VALID_USERS.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid username or password' 
        });
    }

    // Create JWT token (expires in 24 hours)
    const token = jwt.sign(
        { 
            username: user.username, 
            name: user.name,
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        }, 
        JWT_SECRET
    );

    // Send successful response with token and user info
    res.json({
        success: true,
        message: 'Login successful',
        token: token,
        user: {
            username: user.username,
            name: user.name
        }
    });
});

// GET /api/dashboard - Protected dashboard data
app.get('/api/dashboard', authenticateToken, (req, res) => {
    // Generate dashboard data based on authenticated username
    const dashboardData = generateDashboardData(req.user.username);
    
    res.json({
        success: true,
        data: dashboardData
    });
});

// Optional: GET /api/health - Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'Omkar AI Backend',
        timestamp: new Date().toISOString()
    });
});

// Serve the index.html for any unmatched routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
    🚀 Omkar AI Backend Server is running!
    📡 API URL: http://localhost:${PORT}/api
    🌐 Dashboard: http://localhost:${PORT}
    
    🔐 Test Credentials:
       Username: student  | Password: learn
       Username: teacher  | Password: teach123
       Username: demo     | Password: demo123
    
    ⚡ Press Ctrl+C to stop the server
    `);
});
