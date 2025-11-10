const express = require('express');
const router = express.Router();
const questionDB = require('../models/Question');
const mongoose = require('mongoose');

// POST /api/questions
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/questions body:', req.body);

    // Accept several possible field names the frontend might send
    const questionName =
      req.body.questionName ?? req.body.title ?? req.body.question ?? req.body.questionText;
    const questionUrl = req.body.questionUrl ?? req.body.link ?? req.body.url ?? '';
    const user = req.body.user ?? req.body.author ?? null;

    // Basic validation
    if (!questionName || questionName.toString().trim().length === 0) {
      return res.status(400).json({
        status: false,
        message: 'questionName (title) is required'
      });
    }

    const doc = {
      questionName: questionName,
      questionUrl: questionUrl,
      user: user
    };

    const created = await questionDB.create(doc);

    return res.status(201).json({
      status: true,
      message: 'Question added successfully',
      question: created
    });
  } catch (err) {
    console.error('Error in POST /api/questions ->', err);

    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ status: false, message: 'Validation failed', details: messages });
    }

    return res.status(500).json({ status: false, message: 'Error while adding question' });
  }
});

// GET /api/questions
router.get('/', async (req, res) => {
  try {
    const docs = await questionDB.aggregate([
      {
        $lookup: {
          from: 'answers', // collection to join
          localField: '_id',
          foreignField: 'questionId',
          as: 'allAnswers'
        }
      }
    ]).exec();

    return res.status(200).json(docs);
  } catch (err) {
    console.error('Error in GET /api/questions ->', err);
    return res.status(500).json({
      status: false,
      message: 'Unable to get the question details',
      error: err.message || err
    });
  }
});

module.exports = router;
