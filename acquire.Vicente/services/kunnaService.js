const fetch = require("node-fetch");

const KUNNA_URL = process.env.KUNNA_BASE_URL; // La URL completa con el token
const ALIAS = process.env.KUNNA_ALIAS;

async function fetchKunna(timeStart, timeEnd) {
  const headers = {
    "Content-Type": "application/json"
  };

  const body = {
    time_start: timeStart.toISOString(),
    time_end: timeEnd.toISOString(),
    filters: [
      { filter: "name", values: ["1d"] },
      { filter: "alias", values: [ALIAS] }
    ],
    limit: 100,
    count: false,
    order: "DESC"
  };

  console.log("[DEBUG] KUNNA URL =", KUNNA_URL);
  console.log("[DEBUG] KUNNA BODY =", JSON.stringify(body, null, 2));

  const response = await fetch(KUNNA_URL, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("KUNNA RAW ERROR:", text);
    throw new Error(`KUNNA_BAD_STATUS:${response.status}`);
  }

  const json = await response.json();
  const result = json.result;

  if (!result || !Array.isArray(result.columns) || !Array.isArray(result.values)) {
    throw new Error("KUNNA_INVALID_RESULT");
  }

  return result; // { columns, values }
}

module.exports = { fetchKunna };