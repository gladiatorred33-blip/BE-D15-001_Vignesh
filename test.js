const assert = require('assert').strict;
const http = require('http');
const app = require('./app');
const config = require('./config');

let server;
let savedAccessToken = '';
let savedRefreshToken = '';

function makeRequest(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data: body ? JSON.parse(body) : {} }));
        });
        req.on('error', reject);
        if (postData) req.write(JSON.stringify(postData));
        req.end();
    });
}

async function runTests() {
    console.log('--- STARTING TASK VALIDATION TESTS ---');
    server = app.listen(config.PORT);

    const baseOptions = {
        hostname: 'localhost',
        port: config.PORT,
        headers: { 'Content-Type': 'application/json' }
    };

    try {
        console.log('\nRunning Test 1: User Registration...');
        const regRes = await makeRequest({ ...baseOptions, path: '/api/auth/register', method: 'POST' }, {
            username: 'vignesh_dev',
            password: 'SecurePassword123'
        });
        assert.equal(regRes.status, 201);
        console.log('✅ User Registration passed.');

        console.log('\nRunning Test 2: User Login (Token Issuance)...');
        const loginRes = await makeRequest({ ...baseOptions, path: '/api/auth/login', method: 'POST' }, {
            username: 'vignesh_dev',
            password: 'SecurePassword123'
        });
        assert.equal(loginRes.status, 200);
        assert.ok(loginRes.data.accessToken);
        assert.ok(loginRes.data.refreshToken);
        savedAccessToken = loginRes.data.accessToken;
        savedRefreshToken = loginRes.data.refreshToken;
        console.log('✅ Login successful. Tokens extracted.');

        console.log('\nRunning Test 3: Fetching Optimized Employee Query...');
        const empRes = await makeRequest({
            ...baseOptions,
            path: '/api/employees?departmentId=1',
            method: 'GET',
            headers: { ...baseOptions.headers, 'Authorization': `Bearer \${savedAccessToken}` }
        });
        assert.equal(empRes.status, 200);
        assert.equal(empRes.data.strategyUsed, 'Index-assisted Map Lookup');
        assert.ok(empRes.data.data[0].department.name);
        console.log('✅ Optimized Queries passed.');

        console.log('\nRunning Test 4: Refresh Token Authentication...');
        const refreshRes = await makeRequest({ ...baseOptions, path: '/api/auth/refresh', method: 'POST' }, {
            token: savedRefreshToken
        });
        assert.equal(refreshRes.status, 200);
        assert.ok(refreshRes.data.accessToken);
        console.log('✅ Token Refresh passed.');

        console.log('\n--- ALL TASKS EXECUTED AND VERIFIED SUCCESSFULLY ---');
    } catch (error) {
        console.error('❌ Test sequence failed:', error);
    } finally {
        server.close();
    }
}

runTests();