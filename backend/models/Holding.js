const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stock',
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    averageBuyPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// A user can have only one holding record per stock.
holdingSchema.index({ user: 1, stock: 1 }, { unique: true });

const Holding = mongoose.model('Holding', holdingSchema);

module.exports = Holding;