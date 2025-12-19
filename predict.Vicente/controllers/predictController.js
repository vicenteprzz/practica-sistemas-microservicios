// controllers/predictController.js
const { getModelInfo, predict } = require("../services/tfModelService");
const predictionService = require("../services/predictionService");

// function list ya incluida:
async function list(req, res) {
  const all = await predictionService.getAll();
  res.json(all);
}

function health(req, res) {
  res.json({
    status: "ok",
    service: "predict"
  });
}

function ready(req, res) {
  const info = getModelInfo();

  if (!info.ready) {
    return res.status(503).json({
      ready: false,
      modelVersion: info.modelVersion,
      message: "Model is still loading"
    });
  }

  res.json({
    ready: true,
    modelVersion: info.modelVersion
  });
}


async function list(req, res) {
  const all = await predictionService.getAll();
  res.json(all);
}


async function doPredict(req, res) {
  const start = Date.now();

  try {
    const info = getModelInfo();
    if (!info.ready) {
      return res.status(503).json({
        error: "Model not ready",
        ready: false
      });
    }

    const { features, meta } = req.body;

    if (!features) {
      return res.status(400).json({ error: "Missing features" });
    }
    if (!meta || typeof meta !== "object") {
      return res.status(400).json({ error: "Missing meta object" });
    }

    const { featureCount } = meta;

    if (featureCount !== info.inputDim) {
      return res.status(400).json({
        error: `featureCount must be ${info.inputDim}, received ${featureCount}`
      });
    }

    if (!Array.isArray(features) || features.length !== info.inputDim) {
      return res.status(400).json({
        error: `features must be an array of ${info.inputDim} numbers`
      });
    }

    const prediction = await predict(features);
    const latencyMs = Date.now() - start;
    const timestamp = new Date().toISOString();

        let saved = null;
    try {
      saved = await predictionService.savePrediction({
        features,
        prediction,
        latencyMs,
        timestamp
      });
    } catch (saveErr) {
      console.error("Warning: no se pudo guardar la predicción:", saveErr);
      // no hacemos return; seguimos y respondemos igual
    }

    res.status(201).json({
      predictionId: saved ? saved._id : null,
      prediction,
      timestamp,
      latencyMs
    });
  } catch (err) {
    console.error("Error en /predict:", err);
    res.status(500).json({ error: "Internal error" });
  }
}

module.exports = {
  health,
  ready,
  doPredict,
  list
};
