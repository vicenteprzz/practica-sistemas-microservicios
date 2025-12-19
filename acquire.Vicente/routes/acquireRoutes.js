const express = require("express");
const router = express.Router();
const { fetchKunna } = require("../services/kunnaService");
const { savePreparedSample } = require("../services/mongoService");

router.post("/data", async (req, res) => {
  try {
    // 1. Obtener datos de Kunna (últimas 24h)
    const timeEnd = new Date();
    const timeStart = new Date(timeEnd.getTime() - 24 * 60 * 60 * 1000);

    const kunnaResult = await fetchKunna(timeStart, timeEnd);
    
    // 2. Procesar datos y calcular features
    const features = extractFeatures(kunnaResult, timeEnd);
    
    // 3. Guardar en MongoDB
    const dataId = await savePreparedSample({
      features,
      rawData: kunnaResult,
      scalerVersion: "v1",
      createdAt: new Date()
    });

    // 4. Devolver según el contrato
    res.status(201).json({
      dataId,
      features,
      featureCount: features.length,
      scalerVersion: "v1",
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error(err);
    
    if (err.message.includes("KUNNA_BAD_STATUS")) {
      return res.status(502).json({ error: "Error fetching data from external API" });
    }
    
    res.status(500).json({ error: err.message });
  }
});

/**
 * Extrae las 7 features del resultado de Kunna:
 * [consumo_t, consumo_t-1, consumo_t-2, hora, dia_semana, mes, dia_mes]
 */
function extractFeatures(kunnaResult, timestamp) {
  const { columns, values } = kunnaResult;
  
  // Encontrar índice de la columna de consumo (ajusta según tus datos)
  const consumoIndex = columns.indexOf("value") || columns.indexOf("consumption") || 1;
  
  // Obtener últimos 3 valores de consumo
  const consumo_t = values[0]?.[consumoIndex] || 0;
  const consumo_t1 = values[1]?.[consumoIndex] || 0;
  const consumo_t2 = values[2]?.[consumoIndex] || 0;
  
  // Extraer características temporales
  const hora = timestamp.getHours();
  const dia_semana = timestamp.getDay();
  const mes = timestamp.getMonth() + 1;
  const dia_mes = timestamp.getDate();
  
  return [consumo_t, consumo_t1, consumo_t2, hora, dia_semana, mes, dia_mes];
}

module.exports = router;