import axios from "axios";

// 🔹 Add your API key here
const PERSPECTIVE_API_KEY = "AIzaSyB9JY8f_iVRBsCt9OP9Gc8yOLq3err_6To"; // ⬅️ Paste your Perspective API key inside the quotes

export const analyzeText = async (text) => {
  try {
    if (!PERSPECTIVE_API_KEY) {
      throw new Error("Perspective API key is missing");
    }

    const url = `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${PERSPECTIVE_API_KEY}`;

    const response = await axios.post(url, {
      comment: { text },
      languages: ["en", "hi"], // English + Hindi
      requestedAttributes: {
        TOXICITY: {},
        PROFANITY: {},
        INSULT: {},
        IDENTITY_ATTACK: {}
      }
    });

    return response.data.attributeScores;
  } catch (error) {
    console.error(
      "Perspective API error:",
      error.response?.data || error.message
    );
    throw new Error("Failed to analyze text");
  }
};
