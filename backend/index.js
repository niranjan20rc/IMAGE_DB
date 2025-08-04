const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

mongoose
  .connect("mongodb://127.0.0.1:27017/imageDB")
  .then(() => console.log("DB Successfully"))
  .catch(() => console.error("DB Error"));

const imageSchema = new mongoose.Schema(
  {
    name: String,
    contentType: String,
    imageBase64: String,
  }
);

const Image = mongoose.model("Image", imageSchema);

app.post("/api/image/upload", async (req, res) => {
  const { name, contentType, imageBase64 } = req.body;
  try {
    const newImage = new Image({ name, contentType, imageBase64 });
    const saved = await newImage.save();
    res.json({ id: saved._id });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
});

app.get("/api/image", async (req, res) => {
  try {
    const images = await Image.find();
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

app.get("/api/image/:id", async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) return res.status(404).json({ error: "Image not found" });
    res.json(image);
  } catch (err) {
    res.status(500).json({ error: "Fetch failed" });
  }
});


app.delete("/api/image/:id", async (req, res) => {
  try {
    await Image.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

app.get("/api/image/:id/view", async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) return res.status(404).send("Image not found");

    const buffer = Buffer.from(image.imageBase64, "base64");
    res.set("Content-Type", image.contentType);
    res.set("Content-Disposition", `inline; filename="${image.name}"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).send("Failed to view image");
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
