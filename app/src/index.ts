import express from 'express';
import { connectToMongoDB } from './db/mongodb';
import accountRoutes from './routes/account.routes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api', accountRoutes);

const startServer = async () => {
  try {
    await connectToMongoDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
