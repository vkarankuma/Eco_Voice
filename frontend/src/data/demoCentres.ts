import { CollectionCentre } from "../types";

export const DEMO_COLLECTION_CENTRES: CollectionCentre[] = [
  {
    id: "demo-hyd-1",
    name: "DEMO: GreenCycle E-Waste Point",
    address: "DEMO DATA ONLY – Sample Tech Corridor, Madhapur, Hyderabad 500081",
    latitude: 17.4483,
    longitude: 78.3915,
    supported_waste_types: ["e_waste", "battery_waste"],
    contact_phone: "Demo Only (Not a real facility)",
    verification_status: "demo_data",
    verification_label: "DEMO DATA – Not a Verified Facility",
  },
  {
    id: "demo-blr-2",
    name: "DEMO: Metro Battery Drop Box",
    address: "DEMO DATA ONLY – Sample Community Hub, Indiranagar, Bengaluru 560038",
    latitude: 12.9784,
    longitude: 77.6408,
    supported_waste_types: ["battery_waste", "e_waste"],
    contact_phone: "Demo Only (Not a real facility)",
    verification_status: "demo_data",
    verification_label: "DEMO DATA – Not a Verified Facility",
  },
  {
    id: "demo-mum-3",
    name: "DEMO: Civic Dry & E-Waste Hub",
    address: "DEMO DATA ONLY – Sample Ward Annex, Andheri West, Mumbai 400053",
    latitude: 19.1363,
    longitude: 72.8277,
    supported_waste_types: ["e_waste", "battery_waste", "recyclable_waste"],
    contact_phone: "Demo Only (Not a real facility)",
    verification_status: "demo_data",
    verification_label: "DEMO DATA – Not a Verified Facility",
  },
];
