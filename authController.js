const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('./config');
const db = require('./db');

const generateAccessToken = (user) => {
    return jwt.sign({ username: user.username }, config.JWT_ACCESS_SECRET, { expiresIn: config.ACCESS_TOKEN_EXPIRY });
};

exports.register = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    const hashedPassword = await bcrypt.hash(password, 10);
    db.users.push({ username, password: hashedPassword, refreshToken: null });
    
    res.status(201).json({ message: 'User registered successfully' });
};

exports.login = async (req, res) => {
    const { username, password } = req.body;
    const user = db.users.find(u => u.username === username);
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = jwt.sign({ username: user.username }, config.JWT_REFRESH_SECRET, { expiresIn: config.REFRESH_TOKEN_EXPIRY });

    user.refreshToken = refreshToken;

    res.json({ accessToken, refreshToken });
};

exports.refreshToken = (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(401).json({ error: 'Refresh token required' });

    const user = db.users.find(u => u.refreshToken === token);
    if (!user) return res.status(403).json({ error: 'Invalid or revoked refresh token' });

    jwt.verify(token, config.JWT_REFRESH_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Refresh token expired' });
        
        const newAccessToken = generateAccessToken({ username: decoded.username });
        res.json({ accessToken: newAccessToken });
    });
};

exports.logout = (req, res) => {
    const { token } = req.body;
    const user = db.users.find(u => u.refreshToken === token);
    if (user) user.refreshToken = null;
    res.json({ message: 'Logged out successfully' });
};