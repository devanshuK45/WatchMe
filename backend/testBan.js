const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const testBan = async () => {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const apiBase = process.env.API_URL || 'http://localhost:5000';

    if (!email || !password) {
        console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in environment before running this script.');
        process.exit(1);
    }

    try {
        const loginRes = await axios.post(`${apiBase}/api/auth/login`, {
            email,
            password
        });
        const token = loginRes.data.token;

        console.log('Logged in, got token');

        const usersRes = await axios.get(`${apiBase}/api/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const normalUser = usersRes.data.find(u => u.role !== 'admin');
        if (!normalUser) {
            console.log('No normal users found to test ban on');
            return;
        }

        console.log(`Attempting to ban user: ${normalUser.email} (${normalUser._id})`);

        const banRes = await axios.put(`${apiBase}/api/users/${normalUser._id}/ban`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Ban success:', banRes.data);
    } catch (e) {
        console.error('Test failed:');
        console.error(e.response?.data || e.message);
    }
};

testBan();
