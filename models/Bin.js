import mongoose from "mongoose";

const binSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: true,
      unique: true
    },

    department: {
      type: String,
      required: true
    },

    lat: {
      type: Number,
      required: true
    },

    lng: {
      type: Number,
      required: true
    },

    capacity: {
      type: Number,
      required: true
    },

    currentFill: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export default mongoose.model("Bin", binSchema);
