import dotenv from "dotenv";

dotenv.config({ path: new URL("../.env", import.meta.url), quiet: true });

const getGroqAPIResponse = async (message) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing");
  }

  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{
        role: "user",
        content: message
      }]
    })
  };

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Groq request failed");
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Groq returned an empty response");
    }

    return reply;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

export default getGroqAPIResponse;
