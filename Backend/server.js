import { createApp } from "./src/app.js";
import { config } from "./src/config.js";

const app = createApp();

app.listen(config.port, () => {
  console.log(`Backend listening on http://localhost:${config.port}`);
  console.log(`Admin dashboard: http://localhost:${config.port}/admin`);
});
