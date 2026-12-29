import raw from "@/content/site-content.json";

// All text and photos that the dashboard can edit. On the server the dashboard replaces the JSON
// file when the owner publishes. {year}, {phone} and {email} are filled in from the school details.
const { year, phone, email } = raw.school;
export const content = JSON.parse(
  JSON.stringify(raw).replaceAll("{year}", year).replaceAll("{phone}", phone).replaceAll("{email}", email),
) as typeof raw;
