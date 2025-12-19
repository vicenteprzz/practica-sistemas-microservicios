const express = require("express");
const fetch = require("node-fetch");  

const ACQUIRE_URL = "http://acquire:3001/data";
const PREDICT_URL = "http://predict:3002/predict";

const app = express();
const PORT = 8080;

// Middleware básico
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "orchestrator"
  });
});

app.post("/run", async (req, res) => {
  try {
    console.log("[ORCHESTRATOR] Starting /run flow...");
    
    // 1. Llamada a Acquire
    console.log("[ORCHESTRATOR] Calling Acquire:", ACQUIRE_URL);
    const acquireResponse = await fetch(ACQUIRE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({})
    });

    if (!acquireResponse.ok) {
      const errorText = await acquireResponse.text();
      console.error("[ORCHESTRATOR] Acquire error:", errorText);
      throw new Error(`ACQUIRE_BAD_STATUS:${acquireResponse.status}`);
    }

    const acquireData = await acquireResponse.json();
    console.log("[ORCHESTRATOR] Acquire response:", acquireData);

    // Validación mínima (defensiva)
    if (
      !Array.isArray(acquireData.features) ||
      acquireData.features.length !== 7
    ) {
      throw new Error("INVALID_FEATURE_VECTOR");
    }

    // 2. Preparar payload para Predict
    const predictPayload = {
      features: acquireData.features,
      meta: {
        featureCount: acquireData.features.length,
        dataId: acquireData.dataId,
        source: "orchestrator"
      }
    };

    console.log("[ORCHESTRATOR] Calling Predict:", PREDICT_URL);

    // 3. Llamada a Predict
    const predictResponse = await fetch(PREDICT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(predictPayload)
    });

    if (!predictResponse.ok) {
      const errorText = await predictResponse.text();
      console.error("[ORCHESTRATOR] Predict error:", errorText);
      throw new Error(`PREDICT_BAD_STATUS:${predictResponse.status}`);
    }

    const predictData = await predictResponse.json();
    console.log("[ORCHESTRATOR] Predict response:", predictData);

    // 4. Respuesta final compacta
    res.status(200).json({
      dataId: acquireData.dataId,
      predictionId: predictData.predictionId,
      prediction: predictData.prediction,
      timestamp: predictData.timestamp
    });

  } catch (error) {
    console.error("[ORCHESTRATOR] Error in /run:", error.message);

    res.status(502).json({
      error: "Orchestration failed",
      detail: error.message
    });
  }
});

// Arranque
app.listen(PORT, () => {
  console.log(`[ORCHESTRATOR] Servicio escuchando en http://localhost:${PORT}`);
});