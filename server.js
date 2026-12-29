require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TOKEN = process.env.FOOTBALL_DATA_TOKEN;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/matches", async (req, res) => {
  if (!TOKEN) {
    return res.status(503).json({
      error: "API token is not configured",
      message: "Add FOOTBALL_DATA_TOKEN to your .env file."
    });
  }

  const date = req.query.date;
  if (!date || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
    return res.status(400).json({ error: "Provide date=YYYY-MM-DD" });
  }

  try {
    const response = await fetch(
      `https://api.football-data.org/v4/matches?dateFrom=${date}&dateTo=${date}`,
      { headers: { "X-Auth-Token": TOKEN } }
    );
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: "Football data provider returned an error",
        details: data
      });
    }
    res.json(data);
  } catch (error) {
    res.status(502).json({ error: "Could not reach football data provider" });
  }
});

app.listen(PORT, () => {
  console.log(`FOOTBALL is running at http://localhost:${PORT}`);
});