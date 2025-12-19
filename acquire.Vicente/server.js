const express = require("express");
const app = express();

app.use(express.json());

const acquireRoutes = require("./routes/acquireRoutes");
app.use("/", acquireRoutes);

app.get("/health", (_, res) => res.send("OK"));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Acquire listening on ${PORT}`);
});
