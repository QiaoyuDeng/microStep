export default async function handler(req, res) {
    try {
      const { userTask } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY;
      const model = "gemini-2.5-flash-preview-09-2025";
  
      if (!apiKey) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });
      if (!userTask?.trim()) return res.status(400).json({ error: "Missing userTask" });
  
      const systemPrompt =
        '你是一位任务拆解专家。请将用户输入的模糊任务拆解为3-5个具体的、可立即执行的微小步骤。必须以 JSON 格式返回：{"steps":["步骤1","步骤2"]}';
  
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `任务是: ${userTask}` }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
  
      const data = await resp.json();
      if (!resp.ok) return res.status(resp.status).json(data);
  
      return res.status(200).json(data);
    } catch (e) {
      return res.status(500).json({ error: e?.message || "server error" });
    }
  }
  