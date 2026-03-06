import mongoose from 'mongoose';
import User from '../models/user.model.js';

async function main() {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/upgenie', {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });

    const users = await User.find().limit(20).lean();
    console.log('users:', users);
    await mongoose.disconnect();
}

main().catch(err=>{console.error(err);});
