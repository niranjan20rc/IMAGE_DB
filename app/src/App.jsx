import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    fetchAllImages();
  }, []);

  const fetchAllImages = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/image");
      setImages(res.data);
    } catch (err) {
      console.error("Fetch images error:", err);
    }
  };

  const handleUpload = () => {
    if (!file) return alert("Choose an image first");
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result.split(",")[1];
      try {
        await axios.post("http://localhost:5000/api/image/upload", {
          name: file.name,
          contentType: file.type,
          imageBase64: base64,
        });
        setFile(null);
        fetchAllImages();
      } catch (err) {
        alert("Upload failed");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/image/${id}`);
      fetchAllImages();
    } catch (err) {
      alert("Delete failed");
    }
  };

  // Download base64 image using blob
  const downloadImage = (img) => {
    const link = document.createElement("a");
    link.href = `data:${img.contentType};base64,${img.imageBase64}`;
    link.download = img.name;
    link.click();
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h2> ImageDB</h2>

      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={handleUpload} style={{ marginLeft: 10 }}>
        Upload
      </button>

      <h3>My Images</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        {images.map((img) => (
          <div
            key={img._id}
            style={{
              border: "1px solid #ccc",
              borderRadius: 10,
              padding: 10,
              width: 220,
              textAlign: "center",
            }}
          >
            <img
              src={`data:${img.contentType};base64,${img.imageBase64}`}
              alt={img.name}
              style={{ width: "100%", borderRadius: "8px" }}
            />
            <p style={{ fontSize: 14, wordBreak: "break-word" }}>{img.name}</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <a
                href={`http://localhost:5000/api/image/${img._id}/view`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "blue", fontSize: 12 }}
              >
                LINK
              </a>
              <button
                onClick={() => downloadImage(img)}
                style={{ color: "green", fontSize: 12, background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                Download
              </button>
              <button onClick={() => handleDelete(img._id)} style={{ fontSize: 12 }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
