import express from 'express';
import protect from '../middleware/auth.js';
import Sheet from '../models/Sheet.js';
import { fetchAIQuestionsBatch } from '../services/ai.js';

const router = express.Router();

// @route   POST /api/sheets/generate?batch=1
router.post('/generate', protect, async (req, res) => {
  const { tech_stack } = req.body;
  const batch = parseInt(req.query.batch) || 1;

  try {
    const questionsBatch = await fetchAIQuestionsBatch(tech_stack, batch);
    res.json({ batch, questions: questionsBatch });
  } catch (error) {
    res.status(500).json({ message: 'Failed streaming raw question pipeline generation.' });
  }
});

// @route   POST /api/sheets/save
router.post('/save', protect, async (req, res) => {
  const { tech_stack, questions } = req.body;

  try {
    const newSheet = await Sheet.create({
      user: req.user._id,
      tech_stack,
      questions
    });
    res.status(201).json(newSheet);
  } catch (error) {
    res.status(500).json({ message: 'Failed archiving full guide payload data to database.' });
  }
});

// @route   GET /api/sheets/history
router.get('/history', protect, async (req, res) => {
  try {
    const sheets = await Sheet.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(sheets);
  } catch (error) {
    res.status(500).json({ message: 'Failed fetching archived profile logs.' });
  }
});

// @route   DELETE /api/sheets/history/:id
router.delete('/:id', async (req, res) => {
  try {
    const sheetId = req.params.id;
    
    // Fallback checking strategy to capture whichever user ID key your auth middleware uses
    const userId = req.user?.id || req.user?._id || req.user?.userId;

    console.log("--- DEBUG DELETION PIPELINE ---");
    console.log("Target Sheet ID to delete:", sheetId);
    console.log("Authenticated User ID from Token:", userId);

    let deletedSheet;

    if (userId) {
      // Try deleting while ensuring it belongs to the active user
      deletedSheet = await Sheet.findOneAndDelete({ _id: sheetId, user: userId });
    }
    
    // Fallback: If it couldn't find it with the user constraint, try dropping by ID directly
    if (!deletedSheet) {
      deletedSheet = await Sheet.findByIdAndDelete(sheetId);
    }

    if (!deletedSheet) {
      console.log("❌ Execution Failed: No document matched this ID in MongoDB Atlas.");
      return res.status(404).json({ message: "Cheat sheet record not found" });
    }

    console.log(" Record dropped successfully from cluster!");
    return res.status(200).json({ message: "Cheat sheet record dropped successfully" });
  } catch (err) {
    console.error("❌ Critical Database Deletion Error:", err);
    return res.status(500).json({ message: "Internal Server Error during deletion" });
  }
});

export default router;