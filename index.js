var express = require('express');
var cors = require('cors');
var app = express();
var PORT = 3000;
require('dotenv').config();
app.use(express.json());
app.use(cors());

// LangChain imports (CommonJS style)
var ChatGoogleGenerativeAI = require('@langchain/google-genai').ChatGoogleGenerativeAI;
var HumanMessage = require('@langchain/core/messages').HumanMessage;

var model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  temperature: 0.3, // Lower for more factual, consistent finance data
  apiKey: process.env.apikey
});

// GET route (unchanged)-
app.get("/", function(req, res) {
  res.json([{ message: "Finance AI API is running." }]);
});

// POST /finance — expects { "company": "Apple Inc." }
app.post("/finance", function(req, res) {
  var companyName = req.body.company;

  if (!companyName || typeof companyName !== 'string') {
    return res.status(400).json({
      error: "Please provide a valid company name in the 'company' field."
    });
  }

  var prompt = 
    "You are a professional financial analyst. Provide a concise, structured financial overview for the company: \"" + 
    companyName + 
    "\". Include only verified or commonly known public data. Format your response as follows:\n\n" +
    "1. **Company Overview**: Brief description and sector.\n" +
    "2. **Key Financial Metrics**: Latest revenue, net income, market cap (if available).\n" +
    "3. **Recent Performance**: Summary of last quarter/year performance.\n" +
    "4. **Outlook**: Short-term and long-term growth prospects.\n" +
    "5. **Risks**: Major financial or operational risks.\n\n" +
    "Keep the tone professional, factual, and avoid speculation. If data is unavailable, state 'Data not publicly available' for that section.";

  var messages = [new HumanMessage({ content: prompt })];

  model.invoke(messages)
    .then(function(response) {
      // Clean up extra whitespace
      var formattedResponse = (response.content || "").trim();

      res.json({
        company: companyName,
        analysis: formattedResponse,
        timestamp: new Date().toISOString()
      });
    })
    .catch(function(error) {
      console.error("AI Model Error:", error.message);
      res.status(500).json({
        error: "Failed to generate financial analysis",
        details: error.message
      });
    });
});

app.listen(PORT, function() {
  console.log("Finance AI Server running at http://localhost:" + PORT);
});