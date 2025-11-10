const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const url = process.env.MONGODB_URL;

module.exports.connect = () => {
  if (!url) return Promise.reject(new Error('MONGODB_URL is not set in backend/.env'));

  return mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
      console.log('MongoDB connected successfully');
      return mongoose;
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      throw err;
    });
};
