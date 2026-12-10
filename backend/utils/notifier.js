import User from "../models/User.js";
import sendEmail from "./sendEmail.js";

const frontendUrl = () => process.env.FRONTEND_URL || "https://rentify.lk";

export const sendSubadminAlert = async ({ subject, type, details, linkPath = "/subadmin" }) => {
  try {
    const recipients = await User.find({ role: "subadmin" }).select("email notificationEmail isNotificationEmailActive");
    const detailRows = Object.entries(details || {})
      .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`)
      .join("");
    await Promise.all(recipients.map((admin) => sendEmail({
      to: admin.isNotificationEmailActive && admin.notificationEmail ? admin.notificationEmail : admin.email,
      subject,
      html: `<h1>Rentify admin alert</h1><p>A ${type.toLowerCase()} needs review.</p><ul>${detailRows}</ul><p><a href="${frontendUrl()}${linkPath}">Open dashboard</a></p>`,
    })));
  } catch (error) {
    console.error("Unable to send admin alert:", error.message);
  }
};

export const sendRejectionEmail = async (user, type, reason, comment) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Rentify: ${type} listing needs changes`,
      html: `<h1>Listing review update</h1><p>Hello ${user.name},</p><p>Your ${type.toLowerCase()} listing needs changes before it can be published.</p><p><strong>Reason:</strong> ${reason}</p>${comment ? `<p>${comment}</p>` : ""}<p><a href="${frontendUrl()}/dashboard">Review your dashboard</a></p>`,
    });
  } catch (error) {
    console.error("Unable to send rejection email:", error.message);
  }
};

export const sendApprovalEmail = async (user, type, itemName) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Rentify: Your ${type} listing is live`,
      html: `<h1>Your listing is live</h1><p>Hello ${user.name},</p><p>Your ${itemName ? `${itemName} ` : ""}${type.toLowerCase()} listing has been approved and is visible to visitors.</p><p><a href="${frontendUrl()}/dashboard">Open dashboard</a></p>`,
    });
  } catch (error) {
    console.error("Unable to send approval email:", error.message);
  }
};

export const sendBookingUpdateEmail = async (bookingOwner, renter, vehicle, status, reason) => {
  try {
    await Promise.all([bookingOwner.email, renter.email].map((to) => sendEmail({
      to,
      subject: `Rentify: Booking ${status} — ${vehicle.title}`,
      html: `<h1>Booking ${status}</h1><p>The booking for <strong>${vehicle.title}</strong> has been ${status.toLowerCase()}.</p>${reason ? `<p>${reason}</p>` : ""}<p><a href="${frontendUrl()}/dashboard?tab=bookings">View dashboard</a></p>`,
    })));
  } catch (error) {
    console.error("Unable to send booking update:", error.message);
  }
};

export const sendNewBookingEmail = async (owner, renterName, vehicleTitle, startDate, endDate, totalAmount) => {
  try {
    const to = owner.isNotificationEmailActive && owner.notificationEmail ? owner.notificationEmail : owner.email;
    await sendEmail({
      to,
      subject: `New booking request: ${vehicleTitle}`,
      html: `<h1>New booking request</h1><p>${renterName} requested <strong>${vehicleTitle}</strong>.</p><p>${new Date(startDate).toDateString()} – ${new Date(endDate).toDateString()}</p><p>Total shown: LKR ${Number(totalAmount).toLocaleString()}</p><p><a href="${frontendUrl()}/dashboard?tab=bookings">Review request</a></p>`,
    });
  } catch (error) {
    console.error("Unable to send new booking email:", error.message);
  }
};
