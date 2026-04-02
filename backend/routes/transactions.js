const express = require('express');
const Transaction = require('../models/Transaction');
const router = express.Router();


// GET all transactions
router.get("/", async (req, res) => {
  const data = await Transaction.find();
  res.json(data);
});

// ADD transaction
router.post("/", async (req, res) => {
  const newTxn = new Transaction(req.body);
  await newTxn.save();
  res.json(newTxn);
});

module.exports = router;