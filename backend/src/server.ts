import app from "./app.js";
import { connectToMongoDB } from "./config/db.js";
import { getBackendPort } from "./config/env.js";

const port = getBackendPort();

app.listen(port, () => {
  console.log(`successfully connected to port ${port}`);
  void connectToMongoDB();
});

