"use client";
import { useState } from "react";
import * as htmlToImage from "html-to-image";

export default function Home() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [slides, setSlides] = useState<any[]>([]);

  const generateSlides = async () => {
    setLoading(true);

  const res = await fetch("/api/generate", {
    method: "POST",
    body: JSON.stringify({ idea }),
  });

  const data = await res.json();
  setSlides(data.slides);

  setLoading(false);
  };
  const regenerateSlide = (index: number) => {
  const newSlides = [...slides];

  const ideaText = idea || "this topic";

  const variations = [
    `Did you know? ${ideaText} is something most people misunderstand.`,
    `A common mistake with ${ideaText} is not practicing enough.`,
    `${ideaText} becomes easier when you break it into small steps.`,
    `Many students struggle with ${ideaText}, but here's a better way.`,
    `Understanding ${ideaText} can boost confidence instantly.`,
  ];

  newSlides[index].content =
    variations[Math.floor(Math.random() * variations.length)];

  setSlides(newSlides);
};

const downloadSlides = async () => {
  const node = document.getElementById("slides-container");

  if (!node) return;

  const dataUrl = await htmlToImage.toPng(node);

  const link = document.createElement("a");
  link.download = "carousel.png";
  link.href = dataUrl;
  link.click();
};

return (

  <main className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
    <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">
      ✨ AI Social Media Studio
    </h1>

    <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl shadow-lg">
      <textarea
        className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 text-gray-800"
        placeholder="Enter your idea... (e.g. why kids forget what they learn)"
        value={idea}
        onChange={(e) => setIdea(e.target.value)}
      />
      
      <button
        onClick={generateSlides}
        className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-lg font-semibold hover:opacity-90 transition"
      >
        {loading ? "Generating..." : "Generate Carousel 🚀"}
      </button>
    </div>
    <div className="text-center mt-8">
  <button
    onClick={downloadSlides}
    className="bg-black text-white px-6 py-2 rounded-lg hover:opacity-80"
  >
    📥 Download Carousel
  </button>
</div>
    <div id="slides-container" className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
      {slides.map((slide, i) => (
  <div
    key={i}
    className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl transition"
  >
    <input
      className="font-bold text-lg mb-2 text-purple-600 w-full outline-none"
      value={slide.title}
      onChange={(e) => {
        const newSlides = [...slides];
        newSlides[i].title = e.target.value;
        setSlides(newSlides);
      }}
    />

    <textarea
      className="text-gray-700 w-full outline-none"
      value={slide.content}
      onChange={(e) => {
        const newSlides = [...slides];
        newSlides[i].content = e.target.value;
        setSlides(newSlides);
      }}
    />
    <button
  onClick={() => regenerateSlide(i)}
  className="mt-3 text-sm text-purple-500 hover:underline"
>
  🔄 Regenerate
</button>
  </div>
))}
    </div>
  </main>
);
}