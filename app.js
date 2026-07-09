const express = require('express');
const { loggerMiddleware, authenticateToken } = require('./middleware');
const authController = require('./authController');
const employeeController = require('./employeeController');
const config = require('./config');

const app = express();
app.use(express.json());

app.use(loggerMiddleware);

app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/refresh', authController.refreshToken);
app.post('/api/auth/logout', authController.logout);

app.get('/api/employees', authenticateToken, employeeController.getEmployeesOptimized);

if (require.main === module) {
    app.listen(config.PORT, () => {
        console.log(`Server running smoothly on port \${config.PORT}`);
    });
}

module.exports = app;