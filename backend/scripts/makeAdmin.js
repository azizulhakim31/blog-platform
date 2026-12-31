require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const makeAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;

        if (!email) {
            throw new Error("ADMIN_EMAIL is missing from .env");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        if (!user) {
            throw new Error(
                "User not found. Register this account first."
            );
        }

        user.role = "admin";
        await user.save();

        console.log(`Admin role assigned to ${user.email}`);
    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

makeAdmin();