import Groq from 'groq-sdk';
import dotenv from 'dotenv';
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const fetchAIQuestionsBatch = async (techStack, batch) => {
  const startNum = ((batch - 1) * 15) + 1;

  const systemPrompt = `You are an elite, technical software engineering interviewer.
Your task is to generate exactly 15 highly professional technical interview questions and comprehensive answers for candidates specializing in ${techStack}.

This is batch loop number ${batch} of a 75-question collection. 
Enforce these structural guidelines strictly:
- Number the questions sequentially from ${startNum} up to ${startNum + 14}.
- Make the content progressively more advanced based on the current batch index.
- Keep answers concise, informative, and structurally rich (2-4 sentences max per item).

You must respond with a single, valid JSON object containing a raw questions array. Do not append any conversational introductory text or markdown formatting blocks.

Target Output JSON Schema Structure:
{
  "batch": ${batch},
  "questions": [
    { "number": ${startNum}, "q": "Core Question Text?", "a": "Comprehensive developer standard answer." }
  ]
}`;

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Compile 15 technical interview evaluations for ${techStack} starting at index ${startNum}.` }
      ],
      model: 'llama-3.1-8b-instant', // Blazing fast inference processing model speed
      temperature: 0.3, // Keeps content highly logical and non-creative
      response_format: { type: "json_object" } // Forces strict engine validation output
    });

    const cleanRawJSON = JSON.parse(chatCompletion.choices[0].message.content);
    return cleanRawJSON.questions || [];
  } catch (error) {
    console.error(`AI Core Pipeline Generation Dropdown: ${error.message}`);
    throw new Error('AI extraction gateway dropped the request payload.');
  }
};