const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
    {
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        blog: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Blog",
            required: true,
        },

        reason: {
            type: String,
            enum: [
                "spam",
                "harassment",
                "misinformation",
                "inappropriate",
                "copyright",
                "other",
            ],
            required: true,
        },

        details: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: "",
        },

        status: {
            type: String,
            enum: ["pending", "reviewed", "dismissed"],
            default: "pending",
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        reviewedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

reportSchema.index({ blog: 1, reporter: 1 });

module.exports = mongoose.model("Report", reportSchema);