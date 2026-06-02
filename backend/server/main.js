import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ "code":200,"message": 'Server started successfully!, Welcome to sec913 under R M Balajee' });
}
);

const PORT = process.env.PORT || 8002;  
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}
);  


