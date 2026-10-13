// Central WhatsApp configuration.
// Replace the placeholder with the owner's WhatsApp number (with country code),
// e.g. "919876543210". Everything on the site books through this number.
export const WHATSAPP_NUMBER = "919876543210"; // DEMO — replace before launch
// True once the owner replaces the placeholder. Until then the site hides the
// floating WhatsApp button, WhatsApp links and direct-chat CTAs instead of
// opening an empty wa.me URL.
export const hasWhatsApp = !WHATSAPP_NUMBER.includes("[") &&
    WHATSAPP_NUMBER.replace(/\D/g, "").length > 0;
export function buildWhatsAppUrl(message) {
    const number = WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
export function buildRoomEnquiryMessage(input) {
    const lines = [
        "Hello Pahadi Rovers, I would like to enquire about a stay.",
        "",
        `Name: ${input.name}`,
        `Phone: ${input.phone}`,
        `Check-in: ${input.checkIn || "Not specified"}`,
        `Check-out: ${input.checkOut || "Not specified"}`,
        `Guests: ${input.guests || "Not specified"}`,
        `Room Type: ${input.roomType || "Not specified"}`,
        input.message ? `Message: ${input.message}` : "",
    ];
    return lines.filter(Boolean).join("\n");
}
export function roomEnquiryMessage(roomName) {
    return `Hello Pahadi Rovers, I would like to enquire about the "${roomName}". Could you share availability and details?`;
}
// Pre-fills the WhatsApp chat from the Check Availability preference form. It
// only relays what the guest entered — it never claims the dates are available.
export function availabilityEnquiryMessage({ roomName, checkIn, checkOut, guests }) {
    const lines = [
        `Hello Pahadi Rovers, I would like to check availability for "${roomName}".`,
        "",
        `Check-in: ${checkIn || "Not specified"}`,
        `Check-out: ${checkOut || "Not specified"}`,
        `Guests: ${guests || "Not specified"}`,
    ];
    return lines.join("\n");
}
export function buildRoomEnquiry() {
    return "Hello Pahadi Rovers, I would like to enquire about a stay. Could you share availability and pricing?";
}
export function generalEnquiryMessage() {
    return "Hello Pahadi Rovers, I would like to make an enquiry.";
}
