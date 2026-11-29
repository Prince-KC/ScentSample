// Local / EC2 entry point. On Vercel, api/index.js is used instead.
import app from "./app.js";
import connectToDb from "./src/connectToDb.js";

const PORT = process.env.PORT || 8000;

app.listen(PORT, async () => {
  console.log(`ScentSampleNepal backend listening on http://localhost:${PORT}`);
  try {
    await connectToDb();
  } catch {
    // error already logged in connectToDb
  }
});
