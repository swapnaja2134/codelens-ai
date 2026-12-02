const aiService = require("../services/ai.service");
const Review = require("../models/Review.model");

// POST /ai/get-response
module.exports.getResponse = async (req, res) => {
  try {
    const { code, language = "javascript", mode = "review" } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ error: "Code is required" });
    }

    const modeInstructions = {
      review:
        "1. **Corrected, Production-Ready Code** — Provide the complete fixed code block first.\n2. **Bugs & Edge Cases Fixed** — Concisely list the bugs, security/logic issues, and edge cases resolved.",
      optimize:
        "1. **Optimized Code** — Provide the refactored, optimal code block first.\n2. **Complexity & Improvements** — State the Before vs. After Time/Space Complexity (Big-O) and key optimizations.",
      explain:
        "1. **Step-by-Step Breakdown** — Explain how the code works clearly.\n2. **Key Concepts & Pitfalls** — Highlight data structures, control flow, and edge cases.",
      tests:
        "1. **Unit Test Suite** — Provide runnable unit test code (Jest for JS, JUnit 5 for Java, PyTest for Python, GoogleTest for C++) covering normal, boundary, and null/invalid inputs.\n2. **Test Case Summary** — Include a compact Markdown table (Test ID, Scenario, Input, Expected Output).",
    };

    const prompt = `
You are a senior software engineer and code reviewer specializing in ${language}.
Analyze the following ${language} code and:
${modeInstructions[mode] || modeInstructions.review}
4. Format your entire response cleanly in Markdown with clear headings.
5. Include syntax-highlighted code blocks using \`\`\`${language}.

Code to analyze:
\`\`\`${language}
${code}
\`\`\`
`;

    const reviewText = await aiService.getAIResponse(prompt);

    // Save review record to MongoDB
    const savedReview = await Review.create({
      language,
      originalCode: code,
      aiResponse: reviewText,
      reviewMode: mode,
    });

    res.status(200).json({
      response: reviewText,
      review: savedReview,
    });
  } catch (error) {
    console.error("AI Controller Error:", error.message);

    if (error.message.includes("overloaded")) {
      return res
        .status(503)
        .json({ error: "The AI service is overloaded. Please try again in a moment." });
    }

    if (error.message.includes("unavailable")) {
      return res
        .status(503)
        .json({ error: "The AI service is currently unavailable. Please try again later." });
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
};

// GET /ai/history
module.exports.getHistory = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(20);
    res.status(200).json(reviews);
  } catch (error) {
    console.error("Get History Error:", error.message);
    res.status(500).json({ error: "Failed to fetch review history" });
  }
};

// DELETE /ai/history/:id
module.exports.deleteHistory = async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Review record not found" });
    }
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Delete History Error:", error.message);
    res.status(500).json({ error: "Failed to delete review" });
  }
};