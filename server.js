const express = require("express");
const cors = require("cors");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3001; // Required for Render

app.use(cors());
app.use(express.json());

// Load attack locations
let attackLocations;
try {
  const data = fs.readFileSync("./locations.json", "utf8");
  attackLocations = JSON.parse(data);
  console.log(
    `Loaded ${attackLocations.sources.length} sources and ${attackLocations.targets.length} targets`,
  );
} catch (error) {
  console.error("Error loading locations.json:", error.message);
  process.exit(1);
}

// Attack types and styles
const attackTypes = [
  "HTTP Flood",
  "SYN Flood",
  "UDP Flood",
  "ICMP Flood",
  "Slowloris",
  "Ping of Death",
  "Layer 7 DDoS",
  "SQL Injection",
  "XSS Attack",
  "Brute Force",
  "Ransomware",
  "Botnet",
];

const attackColors = [
  ["#ff0000", "#ff4400"],
  ["#ff4400", "#ff8800"],
  ["#ff8800", "#ffaa00"],
  ["#ffaa00", "#ffff00"],
  ["#ff2200", "#ff6600"],
  ["#aa0000", "#ff0000"],
];

// Utility functions
const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const randomPick = (array) => array[Math.floor(Math.random() * array.length)];
const randomFloat = (min, max) => Math.random() * (max - min) + min;

const createRandomAttacks = () => {
  const attackCount = randomInt(1, 3);
  const attacks = [];

  for (let i = 0; i < attackCount; i++) {
    const source = randomPick(attackLocations.sources);
    const target = randomPick(attackLocations.targets);

    if (source.lat === target.lat && source.lng === target.lng) {
      i--;
      continue;
    }

    const intensity = randomInt(10, 100);
    const attackType = randomPick(attackTypes);
    const color = attackColors[5];

    attacks.push({
      id: uuidv4(),
      startLat: source.lat,
      startLng: source.lng,
      endLat: target.lat,
      endLng: target.lng,
      intensity,
      attackType,
      color,
      strokeWidth: randomFloat(0.5, 3.0),
      altitude: randomFloat(0.1, 0.5),
      source: source.name,
      sourceCountry: source.country,
      target: target.name,
      targetCountry: target.country,
      targetSector: target.sector || "Unknown",
      duration: randomInt(5, 300),
      timestamp: new Date().toISOString(),
      severity: intensity > 75 ? "HIGH" : intensity > 50 ? "MEDIUM" : "LOW",
    });
  }

  return attacks;
};

// Routes
app.get("/", (req, res) => {
  res.send("DDoS attack backend is running.");
});

app.get("/api/attacks", (req, res) => {
  const attacks = createRandomAttacks();

  const avgIntensity =
    attacks.reduce((sum, a) => sum + a.intensity, 0) / attacks.length;
  const highSeverityCount = attacks.filter((a) => a.severity === "HIGH").length;

  res.json({
    success: true,
    attacks,
    count: attacks.length,
    statistics: {
      averageIntensity: Math.round(avgIntensity),
      highSeverityAttacks: highSeverityCount,
      totalSources: attackLocations.sources.length,
      totalTargets: attackLocations.targets.length,
    },
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
