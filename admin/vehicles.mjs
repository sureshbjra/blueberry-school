// School vehicles and their drivers. The rows live in PostgreSQL (table vehicles), so the parents'
// app can read them later through the shared API.
import { DATE } from "./roles.mjs";

export const KINDS = { van: "Van", bus: "Bus", auto: "Auto", car: "Car", other: "Other" };
export const NUMBER = /^[A-Z0-9][A-Z0-9 -]{3,14}$/;

// Checks a vehicle form. drivers is the list of usernames whose role is driver.
export function vehicleInput(body, drivers) {
  const number = String(body.number ?? "").trim().toUpperCase().replace(/\s+/g, " ");
  const kind = String(body.kind ?? "");
  const seatsText = String(body.seats ?? "").trim();
  const seats = seatsText ? Number(seatsText) : null;
  const driver = String(body.driver ?? "");
  const route = String(body.route ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  const insuranceUntil = String(body.insuranceUntil ?? "").trim();
  const fcUntil = String(body.fcUntil ?? "").trim();
  if (!NUMBER.test(number)) return { error: "Enter the registration number, like TN 74 AB 1234." };
  if (!Object.hasOwn(KINDS, kind)) return { error: "Choose the kind of vehicle." };
  if (seats !== null && !(Number.isInteger(seats) && seats >= 1 && seats <= 80)) return { error: "Seats must be a number from 1 to 80." };
  if (driver && !drivers.includes(driver)) return { error: "Choose a driver from the list. Add the driver on the People page first." };
  if (route.length > 120) return { error: "Keep the route under 120 letters." };
  if (notes.length > 300) return { error: "Keep the notes under 300 letters." };
  for (const d of [insuranceUntil, fcUntil]) if (d && !DATE.test(d)) return { error: "Choose the dates from the calendar." };
  return { number, kind, seats, driver: driver || null, route: route || null, notes: notes || null, insuranceUntil: insuranceUntil || null, fcUntil: fcUntil || null };
}

// "soon" within 30 days, "past" once the date has gone.
export function due(date) {
  if (!date) return null;
  const days = (new Date(`${date}T23:59:59+05:30`) - Date.now()) / 86_400_000;
  return days < 0 ? "past" : days <= 30 ? "soon" : null;
}
