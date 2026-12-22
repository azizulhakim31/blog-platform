const Notification = require("../models/Notification");

const createNotification = async ({
    recipient,
    sender,
    type,
    blog,
    comment = null,
    message
}) => {
    if (recipient.toString() === sender.toString()) {
        return null;
    }

    return Notification.create({
        recipient,
        sender,
        type,
        blog,
        comment,
        message
    });
};

module.exports = createNotification;