import User from "../models/User.js";
import sendEmail from "./sendEmail.js";
import { escapeHtml } from "./escapeHtml.js";

/**
 * Sends an email alert to all users with the role 'subadmin'
 * @param {Object} params
 * @param {string} params.subject - Email subject
 * @param {string} params.type - 'Vehicle'
 * @param {Object} params.details - Summary details for the email body
 * @param {string} params.linkPath - Path to the specific dashboard tab
 */
export const sendSubadminAlert = async ({ subject, type, details, linkPath }) => {
    try {
        const subadmins = await User.find({ role: "subadmin" });
        
        if (!subadmins || subadmins.length === 0) {
            console.log("No subadmins found to notify.");
            return;
        }

        const dashboardUrl = (process.env.FRONTEND_URL || "https://rentify.lk") + (linkPath || "/subadmin");

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #0d9488; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Rentify Admin Alert</h1>
                </div>
                <div style="padding: 32px; color: #1e293b;">
                    <h2 style="font-size: 20px; color: #0d9488; margin-top: 0;">New Pending ${escapeHtml(type)}</h2>
                    <p style="font-size: 16px; line-height: 1.6;">A new ${escapeHtml(type.toLowerCase())} request has been submitted and requires your attention.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 24px 0;">
                        <h3 style="font-size: 14px; text-transform: uppercase; color: #64748b; margin-top: 0; margin-bottom: 12px; letter-spacing: 0.05em;">Details</h3>
                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 15px;">
                            ${Object.entries(details).map(([key, value]) => `
                                <li style="margin-bottom: 8px;">
                                    <strong style="color: #475569;">${escapeHtml(key)}:</strong> ${escapeHtml(value)}
                                </li>
                            `).join('')}
                        </ul>
                    </div>

                    <div style="text-align: center; margin-top: 32px;">
                        <a href="${escapeHtml(dashboardUrl)}" style="background-color: #0d9488; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Review in Dashboard</a>
                    </div>
                </div>
                <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
                    <p style="margin: 0;">This is an automated notification from the Rentify Platform.</p>
                </div>
            </div>
        `;

        const emailPromises = subadmins.map(admin => {
            // Determine recipient email: use notificationEmail if active, otherwise fallback to login email
            const recipientEmail = (admin.isNotificationEmailActive && admin.notificationEmail) 
                ? admin.notificationEmail 
                : admin.email;

            return sendEmail({
                to: recipientEmail,
                subject: subject,
                html: html
            }).catch(err => console.error(`Failed to send email to ${recipientEmail}:`, err));
        });

        await Promise.all(emailPromises);
        console.log(`Sub-admin alerts sent for ${type}`);
        
    } catch (error) {
        console.error("Error in sendSubadminAlert:", error);
    }
};

/**
 * Sends a rejection notification to a user
 * @param {Object} user - User document
 * @param {string} type - 'Vehicle', or 'Review'
 * @param {string} reason - Selected rejection reason
 * @param {string} comment - Optional additional feedback
 */
export const sendRejectionEmail = async (user, type, reason, comment) => {
    try {
        const resubmitLinks = {
            'Vehicle': '/owner/vehicles',
            'Review': '/bookings'
        };

        const linkPath = resubmitLinks[type] || '/';
        const dashboardUrl = (process.env.FRONTEND_URL || "https://rentify.lk") + linkPath;

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #ef4444; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Action Required: Rentify</h1>
                </div>
                <div style="padding: 32px; color: #1e293b;">
                    <h2 style="font-size: 20px; color: #ef4444; margin-top: 0;">Your ${escapeHtml(type)} submission was not approved</h2>
                    <p style="font-size: 16px; line-height: 1.6;">Hello ${escapeHtml(user.name)},</p>
                    <p style="font-size: 16px; line-height: 1.6;">Our moderation team has reviewed your ${escapeHtml(type.toLowerCase())} submission and unfortunately, it could not be approved at this time.</p>
                    
                    <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 24px 0; border-left: 4px solid #ef4444;">
                        <h3 style="font-size: 14px; text-transform: uppercase; color: #991b1b; margin-top: 0; margin-bottom: 8px;">Reason for Rejection</h3>
                        <p style="font-size: 15px; margin-bottom: 0; font-weight: 600; color: #1e293b;">${escapeHtml(reason)}</p>
                        ${comment ? `<p style="font-size: 14px; margin-top: 8px; color: #475569; font-style: italic;">"${escapeHtml(comment)}"</p>` : ''}
                    </div>

                    <p style="font-size: 15px; line-height: 1.6;"><strong>Next Steps:</strong> Please address the issue above and resubmit your details for review.</p>

                    <div style="text-align: center; margin-top: 32px;">
                        <a href="${escapeHtml(dashboardUrl)}" style="background-color: #1e293b; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Go to Resubmit</a>
                    </div>
                </div>
                <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
                    <p style="margin: 0;">This is an automated message from Rentify. If you have questions, please contact support.</p>
                </div>
            </div>
        `;

        await sendEmail({
            to: user.email,
            subject: `Rentify: Your ${type} Submission Status Update`,
            html: html
        });

        console.log(`Rejection email sent to ${user.email} for ${type}`);
    } catch (error) {
        console.error("Error in sendRejectionEmail:", error);
    }
};

/**
 * Sends an approval notification to a user
 * @param {Object} user - User document
 * @param {string} type - 'Vehicle'
 * @param {string} itemName - Optional name of the approved item (e.g. vehicle title)
 */
export const sendApprovalEmail = async (user, type, itemName) => {
    try {
        const dashboardUrl = (process.env.FRONTEND_URL || "https://rentify.lk") + "/dashboard";
        
        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #10b981; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Congratulations!</h1>
                </div>
                <div style="padding: 32px; color: #1e293b;">
                    <h2 style="font-size: 20px; color: #10b981; margin-top: 0;">Your ${escapeHtml(type)} has been approved</h2>
                    <p style="font-size: 16px; line-height: 1.6;">Hello ${escapeHtml(user.name)},</p>
                    <p style="font-size: 16px; line-height: 1.6;">We're happy to inform you that your ${escapeHtml(type.toLowerCase())} ${itemName ? `(${escapeHtml(itemName)}) ` : ''}has been successfully reviewed and approved by our team.</p>
                    
                    ${type === 'Vehicle' ? '<p style="font-size: 15px; line-height: 1.6;">Your listing is now live and visible to potential renters. Good luck with your first booking!</p>' : ''}

                    <div style="text-align: center; margin-top: 32px;">
                        <a href="${escapeHtml(dashboardUrl)}" style="background-color: #1e293b; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Go to Dashboard</a>
                    </div>
                </div>
                <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
                    <p style="margin: 0;">Thank you for being part of Rentify!</p>
                </div>
            </div>
        `;

        await sendEmail({
            to: user.email,
            subject: `Rentify: Your ${type} has been Approved!`,
            html: html
        });

        console.log(`Approval email sent to ${user.email} for ${type}`);
    } catch (error) {
        console.error("Error in sendApprovalEmail:", error);
    }
};

/**
 * Sends a generic booking update (rejection/cancellation)
 */
export const sendBookingUpdateEmail = async (bookingOwner, renter, vehicle, status, reason) => {
    try {
        const dashboardUrl = (process.env.FRONTEND_URL || "https://rentify.lk") + "/dashboard?tab=bookings";
        const isCancellation = status === 'CANCELLED';
        
        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #64748b; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Booking ${isCancellation ? 'Cancelled' : 'Update'}</h1>
                </div>
                <div style="padding: 32px; color: #1e293b;">
                    <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
                    <p style="font-size: 16px; line-height: 1.6;">This is to notify you that the booking for <strong>${escapeHtml(vehicle.title)}</strong> has been <strong>${escapeHtml(status.toLowerCase())}</strong>.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 24px 0;">
                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 15px;">
                            <li style="margin-bottom: 8px;"><strong style="color: #475569;">Vehicle:</strong> ${escapeHtml(vehicle.title)}</li>
                            <li style="margin-bottom: 8px;"><strong style="color: #475569;">Status:</strong> ${escapeHtml(status)}</li>
                            ${reason ? `<li style="margin-bottom: 8px;"><strong style="color: #475569;">Reason:</strong> ${escapeHtml(reason)}</li>` : ''}
                        </ul>
                    </div>

                    <div style="text-align: center; margin-top: 32px;">
                        <a href="${escapeHtml(dashboardUrl)}" style="background-color: #1e293b; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">View Dashboard</a>
                    </div>
                </div>
            </div>
        `;

        // Notify both parties of the update
        const participants = [renter.email, bookingOwner.email];
        await Promise.all(participants.map(email => 
            sendEmail({
                to: email,
                subject: `Rentify: Booking ${status} - ${vehicle.title}`,
                html: html
            })
        ));

        console.log(`Booking update (${status}) emails sent to renter and owner`);
    } catch (error) {
        console.error("Error in sendBookingUpdateEmail:", error);
    }
};

/**
 * Sends a notification to the owner about a new booking request
 */
export const sendNewBookingEmail = async (owner, renterName, vehicleTitle, startDate, endDate, totalAmount) => {
    try {
        const dashboardUrl = (process.env.FRONTEND_URL || "https://rentify.lk") + "/dashboard?tab=bookings";
        
        // Determine recipient email: use notificationEmail if active, otherwise fallback to login email
        const recipientEmail = (owner.isNotificationEmailActive && owner.notificationEmail) 
            ? owner.notificationEmail 
            : owner.email;

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #2563eb; padding: 24px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">New Booking Request</h1>
                </div>
                <div style="padding: 32px; color: #1e293b;">
                    <p style="font-size: 16px; line-height: 1.6;">Hello <strong>${escapeHtml(owner.name)}</strong>,</p>
                    <p style="font-size: 16px; line-height: 1.6;">You have received a new booking request for your vehicle, <strong>${escapeHtml(vehicleTitle)}</strong>.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 24px 0; border: 1px solid #e2e8f0;">
                        <h3 style="font-size: 14px; text-transform: uppercase; color: #64748b; margin-top: 0; margin-bottom: 12px; letter-spacing: 0.05em;">Reservation Details</h3>
                        <ul style="list-style: none; padding: 0; margin: 0; font-size: 15px;">
                            <li style="margin-bottom: 8px;"><strong style="color: #475569;">Renter:</strong> ${escapeHtml(renterName)}</li>
                            <li style="margin-bottom: 8px;"><strong style="color: #475569;">Dates:</strong> ${new Date(startDate).toDateString()} - ${new Date(endDate).toDateString()}</li>
                            <li style="margin-bottom: 8px;"><strong style="color: #475569;">Total Amount:</strong> LKR ${totalAmount.toLocaleString()}</li>
                        </ul>
                    </div>

                    <p style="font-size: 15px; line-height: 1.6;">Please review this request in your dashboard to accept or reject it.</p>

                    <div style="text-align: center; margin-top: 32px;">
                        <a href="${escapeHtml(dashboardUrl)}" style="background-color: #2563eb; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; display: inline-block;">Manage Booking</a>
                    </div>
                </div>
                <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
                    <p style="margin: 0;">This request will expire if not handled promptly.</p>
                </div>
            </div>
        `;

        await sendEmail({
            to: recipientEmail,
            subject: `🔔 New Booking Request: ${vehicleTitle}`,
            html: html
        });

        console.log(`New booking email sent to ${recipientEmail}`);
    } catch (error) {
        console.error("Error in sendNewBookingEmail:", error);
    }
};
