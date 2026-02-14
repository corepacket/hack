import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: true
    },

    department: {
      type: String,
      required: true
    },

    location: {
      lat: Number,
      lng: Number
    },

    images: {
      topView: String,
      sideView: String
    },

    ai_output: {
      fill_percentage: {
        type: Number,
        default: null
      },
      confidence: {
        type: Number,
        default: null
      }
    },

    manual_override: {
      type: Number,
      default: null
    },

    action_triggered: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
