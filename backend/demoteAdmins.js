const mongoose = require('mongoose');
const path = require('path');
const User = require('./models/User');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const mongoUri = process.env.MONGO_URI;
const keepAdminEmail = process.env.ADMIN_EMAIL;

if (!mongoUri || !keepAdminEmail) {
    console.error('Missing required MONGO_URI or ADMIN_EMAIL environment variable.');
    process.exit(1);
}

mongoose.connect(mongoUri)
    .then(async () => {
        try {
            const res = await User.updateMany(
                { email: { $ne: keepAdminEmail } },
                { $set: { role: 'user' } }
            );
            console.log('Demoted to user:', res.modifiedCount);
        } catch (err) {
            console.error(err);
        } finally {
            process.exit(0);
        }
    });
