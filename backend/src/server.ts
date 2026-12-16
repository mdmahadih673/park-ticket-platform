import app from "./app.js";
import { getBackendPort } from "./config/env.js";

const port = getBackendPort();

app.listen(port, () => {
  console.log(`[backend] Server listening on port ${port}`);
});
