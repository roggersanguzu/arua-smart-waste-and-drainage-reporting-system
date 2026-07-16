import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User";
import { Team } from "../src/models/Team";
import { Vehicle } from "../src/models/Vehicle";
import { Report } from "../src/models/Report";
import { MarketplaceListing } from "../src/models/MarketplaceListing";
import { Notification } from "../src/models/Notification";

loadEnvConfig(process.cwd(), true);

async function main() {
  if (!process.env.MONGODB_URI?.trim()) throw new Error("MONGODB_URI is required");
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "true") throw new Error("Demo seed is disabled in production. Do not seed municipal production data.");
  const password = process.env.DEMO_SEED_PASSWORD?.trim();
  if (!password || password.length < 12) throw new Error("Set DEMO_SEED_PASSWORD to at least 12 characters");
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME || "arua_smart_waste" });
  const passwordHash = await bcrypt.hash(password, 12);

  const people = [
    { name: "Sarah Acayo", email: "central.admin@demo.arua.ug", phone: "0772000101", role: "division_admin", divisionId: "arua-central", ward: "Bazaar" },
    { name: "Moses Draku", email: "field.officer@demo.arua.ug", phone: "0772000102", role: "field_officer", divisionId: "ayivu", ward: "Ariwara" },
    { name: "Amina K.", email: "citizen@demo.arua.ug", phone: "0772000103", role: "citizen", divisionId: "arua-central", ward: "Mvara", points: 1280, badges: ["first_responder", "drain_defender", "waste_watcher"] },
    { name: "Green Cycle Arua", email: "recycler@demo.arua.ug", phone: "0772000104", role: "recycler", divisionId: "arua-central", ward: "Pangisa" },
  ] as const;
  const users = new Map<string, mongoose.Types.ObjectId>();
  for (const person of people) {
    const user = await User.findOneAndUpdate({ email: person.email }, { $set: { ...person, passwordHash, isActive: true } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    users.set(person.email, user._id);
  }

  const teamSeeds = [
    { code: "DU-02", name: "Drainage Unit 02", divisionId: "arua-central", specialisation: "drainage", status: "available", currentLocation: { type: "Point", coordinates: [30.906, 3.031] } },
    { code: "CT-04", name: "Clean Team 04", divisionId: "arua-central", specialisation: "waste", status: "available", currentLocation: { type: "Point", coordinates: [30.91, 3.026] } },
    { code: "CT-06", name: "Ayivu Clean Team 06", divisionId: "ayivu", specialisation: "waste", status: "available", currentLocation: { type: "Point", coordinates: [30.887, 3.057] } },
    { code: "IN-03", name: "Inspection Unit 03", divisionId: "ayivu", specialisation: "inspection", status: "available", currentLocation: { type: "Point", coordinates: [30.895, 3.047] } },
    { code: "HZ-01", name: "Hazmat Response 01", divisionId: "arua-central", specialisation: "hazardous", status: "available", currentLocation: { type: "Point", coordinates: [30.913, 3.019] } },
  ];
  const teams = new Map<string, mongoose.Types.ObjectId>();
  for (const seed of teamSeeds) { const team = await Team.findOneAndUpdate({ code: seed.code }, { $set: seed }, { upsert: true, new: true, setDefaultsOnInsert: true }); teams.set(seed.code, team._id); }

  const vehicleSeeds = [
    { registration: "ARU 017", label: "Central Refuse Truck 17", type: "garbage_truck", divisionId: "arua-central", status: "on_route", fuelPercent: 74, odometerKm: 42810, assignedTeam: teams.get("CT-04"), currentLocation: { type: "Point", coordinates: [30.908, 3.027] }, lastTelemetryAt: new Date() },
    { registration: "UG 0432W", label: "Drainage Jetter 01", type: "drainage_jetter", divisionId: "arua-central", status: "on_route", fuelPercent: 61, odometerKm: 18420, assignedTeam: teams.get("DU-02"), currentLocation: { type: "Point", coordinates: [30.903, 3.033] }, lastTelemetryAt: new Date() },
    { registration: "ARU 022", label: "Ayivu Tipper 22", type: "tipper", divisionId: "ayivu", status: "available", fuelPercent: 89, odometerKm: 31600 },
    { registration: "UG 9184M", label: "Inspection Motorcycle", type: "motorcycle", divisionId: "ayivu", status: "available", fuelPercent: 46, odometerKm: 9200, assignedTeam: teams.get("IN-03") },
    { registration: "ARU 011", label: "Central Refuse Truck 11", type: "garbage_truck", divisionId: "arua-central", status: "maintenance", fuelPercent: 32, odometerKm: 66980, nextServiceAtKm: 67000 },
  ];
  for (const seed of vehicleSeeds) await Vehicle.findOneAndUpdate({ registration: seed.registration }, { $set: seed }, { upsert: true, new: true, setDefaultsOnInsert: true });

  const reportSeeds = [
    { trackingCode: "ARU-2026-9F31A2", type: "blocked_drain", severity: "critical", status: "reported", divisionId: "arua-central", ward: "Pangisa", address: "River Oli channel, Kampala Road", description: "The drain is fully blocked and water is entering the main road.", coordinates: [30.911, 3.028], score: 96, band: "emergency", hours: 4 },
    { trackingCode: "ARU-2026-4C71D8", type: "illegal_dumping", severity: "high", status: "verified", divisionId: "ayivu", ward: "Ariwara", address: "Ediofe road junction", description: "A large waste pile is obstructing pedestrians and attracting animals.", coordinates: [30.889, 3.053], score: 79, band: "high", hours: 12 },
    { trackingCode: "ARU-2026-A25B19", type: "overflowing_bin", severity: "medium", status: "assigned", divisionId: "arua-central", ward: "Bazaar", address: "Arua Central Market loading bay", description: "The public bin has overflowed into the market loading area.", coordinates: [30.91, 3.021], score: 56, band: "standard", hours: 48, team: "CT-04" },
    { trackingCode: "ARU-2026-E84F02", type: "damaged_drain", severity: "high", status: "in_progress", divisionId: "ayivu", ward: "Anipi", address: "Oli Division access road", description: "Drain cover collapsed and creates a danger for motorcycles.", coordinates: [30.897, 3.046], score: 74, band: "high", hours: 12, team: "DU-02" },
  ] as const;
  for (const seed of reportSeeds) {
    await Report.findOneAndUpdate({ trackingCode: seed.trackingCode }, { $set: { reporter: users.get("citizen@demo.arua.ug"), reporterSnapshot: { name: "Amina K.", phone: "0772000103", email: "citizen@demo.arua.ug" }, type: seed.type, severity: seed.severity, status: seed.status, divisionId: seed.divisionId, ward: seed.ward, address: seed.address, description: seed.description, location: { type: "Point", coordinates: seed.coordinates }, nearbyLandmark: "major_road", media: [], priority: { score: seed.score, band: seed.band }, assignedTeam: "team" in seed ? teams.get(seed.team) : undefined, statusHistory: [{ status: seed.status, at: new Date(), note: "Development demonstration record" }], consentToContact: true, slaDueAt: new Date(Date.now() + seed.hours * 3600000) } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }

  const seller = users.get("citizen@demo.arua.ug");
  if (seller) await MarketplaceListing.findOneAndUpdate({ seller, material: "pet_plastic", status: "available" }, { $set: { seller, sellerSnapshot: { name: "Amina K.", phone: "0772000103" }, material: "pet_plastic", quantityKg: 85, askingPriceUgxPerKg: 1200, divisionId: "arua-central", ward: "Mvara", location: { type: "Point", coordinates: [30.904, 3.025] }, pickupRequired: true, availableFrom: new Date(), status: "available", photos: [] } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  const citizen = users.get("citizen@demo.arua.ug");
  if (citizen) await Notification.findOneAndUpdate({ user: citizen, title: "Welcome to Arua Smart City" }, { $setOnInsert: { user: citizen, title: "Welcome to Arua Smart City", message: "Your community dashboard is ready. Thank you for helping keep Arua clean.", type: "system", channel: "in_app" } }, { upsert: true });
  console.log(`Demo dataset ready: ${people.length} users, ${teamSeeds.length} teams, ${vehicleSeeds.length} vehicles, ${reportSeeds.length} reports.`);
  console.log(`Demo login password: the value of DEMO_SEED_PASSWORD (not printed for safety).`);
  await mongoose.disconnect();
}

main().catch(async (error) => { console.error(error instanceof Error ? error.message : error); await mongoose.disconnect().catch(() => undefined); process.exit(1); });
