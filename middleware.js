const jwt = require('jsonwebtoken');
const config = require('./config');

// Task: Configure Logging Middleware
const loggerMiddleware = (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`[\${new Date().toISOString()}] \${req.method} \${req.originalUrl} - Status: \${res.statusCode} (\${duration}ms)`);
    });
    next();
};

// Access Token Verification Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token missing' });
    }

    jwt.verify(token, config.JWT_ACCESS_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Access token expired or invalid' });
        }
        req.user = user;
        next();
    });
};

module.exports = { loggerMiddleware, authenticateToken };