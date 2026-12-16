import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";

// app.use(cors());

const port = 5000;

app.listen(port, () => {
  console.log(`successfully connected to port ${port}`);
  void connectToMongoDB();
});

