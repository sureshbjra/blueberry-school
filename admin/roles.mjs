// Who is who in the dashboard, and which parts each person may open. The server checks every page
// and every action against this list, so a role only ever sees its own part.
export const ROLES = {
  owner: { label: "Owner", can: ["website", "database", "people", "vehicles", "activity", "signin"] },
  headmaster: { label: "Headmaster", can: ["people", "vehicles", "activity"] },
  developer: { label: "Website developer", can: ["website", "database", "activity"] }, // publishing and database changes wait for the owner
  teacher: { label: "Teacher", can: [] },
  staff: { label: "Staff", can: [] },
  driver: { label: "Driver", can: ["myvehicles"] },
  parent: { label: "Parent", can: [] },
};
export const ORDER = Object.keys(ROLES);
export const can = (role, what) => Boolean(ROLES[role]?.can.includes(what));
export const label = (role) => ROLES[role]?.label ?? role;

// Whom each role may add, change and remove. Nobody can add or remove the owner here.
const MANAGES = { owner: ["headmaster", "developer", "teacher", "staff", "driver", "parent"], headmaster: ["teacher", "staff", "driver", "parent"] };
export const manages = (role) => MANAGES[role] ?? [];

// Details kept with each login. Returns { error } when something doesn't fit.
export const PHONE = /^\+?[0-9][0-9 ]{7,17}$/;
export const DATE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export function profile(body, role) {
  const fullName = String(body.fullName ?? "").trim().replace(/\s+/g, " ");
  const phone = String(body.phone ?? "").trim();
  const licenceUntil = role === "driver" ? String(body.licenceUntil ?? "").trim() : "";
  if (!fullName || fullName.length > 80) return { error: "Enter their full name (up to 80 letters)." };
  if (phone && !PHONE.test(phone)) return { error: "Enter the phone number with digits only, like +91 98765 43210." };
  if (licenceUntil && !DATE.test(licenceUntil)) return { error: "Choose the date the driving licence is valid until." };
  return { fullName, phone: phone || undefined, licenceUntil: licenceUntil || undefined };
}
