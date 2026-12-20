const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./database/connectDB.js');
const RequestLogger = require('./middlewares/logger.js');
const errorhandler = require('./middlewares/errorHandler.js');

const articleRoutes = require('./routes/article.routes.js');
const authRoutes = require('./routes/auth.routes');


const app = express();

const PORT = process.env.PORT || 3000;

dotenv.config();
connectDB();

// Middleware
app.use(express.json());
app.use(cors('*'));
app.use(RequestLogger);
app.use(errorhandler);
app.use('/api', articleRoutes);
app.use('/auth', authRoutes);
app.use(articleRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})