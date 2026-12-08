/**
 * Real makes/models with realistic headline specs. Garages/listings are invented elsewhere.
 * Keep in sync with api/src/car-seed-data.ts — web uses this for the static sample catalogue.
 */

export type SeedCarModel = {
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  fuel: string;
  drivetrain: string;
  doors: number;
  seats: number;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  /** When set, seed listings use this model year (vintage / special stock). */
  classicYear?: number;
};

export type SeedGarage = {
  name: string;
  city: string;
  tagline: string;
};

export type SeedListing = {
  make: string;
  model: string;
  trimName: string;
  garageName: string;
  conditionType: "new" | "used";
  year: number;
  colour: string;
  mileage: number;
  coinPrice: number;
  ownerLabel: string;
};

export const SEED_CAR_MODELS: SeedCarModel[] = [
  // Everyday / family / EV bay
  { make: "Ford", model: "Focus", trimName: "ST-Line 1.0", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 155, topSpeedMph: 131, zeroToSixtySecs: 8.4 },
  { make: "Ford", model: "Puma", trimName: "ST-Line 1.0 EcoBoost", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 155, topSpeedMph: 124, zeroToSixtySecs: 8.7 },
  { make: "Ford", model: "Fiesta", trimName: "ST-Line 1.0", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 125, topSpeedMph: 124, zeroToSixtySecs: 9.4 },
  { make: "Ford", model: "Kuga", trimName: "ST-Line 1.5 EcoBoost", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 121, zeroToSixtySecs: 9.7 },
  { make: "Volkswagen", model: "Golf", trimName: "Life 1.5 TSI", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 132, zeroToSixtySecs: 8.5 },
  { make: "Volkswagen", model: "Tiguan", trimName: "Elegance 1.5 eTSI", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 126, zeroToSixtySecs: 9.2 },
  { make: "Volkswagen", model: "Polo", trimName: "Life 1.0 TSI", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 95, topSpeedMph: 116, zeroToSixtySecs: 10.8 },
  { make: "Volkswagen", model: "ID.3", trimName: "Pro Performance", bodyType: "Hatchback", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 99, zeroToSixtySecs: 7.3 },
  { make: "Toyota", model: "Corolla", trimName: "Icon Hybrid", bodyType: "Hatchback", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 140, topSpeedMph: 112, zeroToSixtySecs: 9.1 },
  { make: "Toyota", model: "RAV4", trimName: "Design Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 218, topSpeedMph: 111, zeroToSixtySecs: 8.1 },
  { make: "Toyota", model: "Yaris", trimName: "Design Hybrid", bodyType: "Hatchback", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 116, topSpeedMph: 109, zeroToSixtySecs: 9.7 },
  { make: "Toyota", model: "Land Cruiser", trimName: "Invincible", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 7, bhp: 204, topSpeedMph: 112, zeroToSixtySecs: 8.0 },
  { make: "Honda", model: "Civic", trimName: "Elegance 1.5 VTEC", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 182, topSpeedMph: 137, zeroToSixtySecs: 7.8 },
  { make: "Honda", model: "CR-V", trimName: "Elegance e:HEV", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 184, topSpeedMph: 116, zeroToSixtySecs: 9.0 },
  { make: "Honda", model: "Jazz", trimName: "Advance e:HEV", bodyType: "Hatchback", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 109, topSpeedMph: 109, zeroToSixtySecs: 9.5 },
  { make: "Vauxhall", model: "Corsa", trimName: "GS 1.2 Turbo", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 100, topSpeedMph: 117, zeroToSixtySecs: 10.2 },
  { make: "Vauxhall", model: "Mokka", trimName: "Ultimate 1.2 Turbo", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 130, topSpeedMph: 124, zeroToSixtySecs: 9.2 },
  { make: "Vauxhall", model: "Astra", trimName: "GS 1.2 Turbo", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 130, topSpeedMph: 130, zeroToSixtySecs: 9.7 },
  { make: "BMW", model: "3 Series", trimName: "320i M Sport", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 184, topSpeedMph: 146, zeroToSixtySecs: 7.1 },
  { make: "BMW", model: "X3", trimName: "xDrive20d M Sport", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 5, bhp: 190, topSpeedMph: 132, zeroToSixtySecs: 7.9 },
  { make: "BMW", model: "1 Series", trimName: "M135i xDrive", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 302, topSpeedMph: 155, zeroToSixtySecs: 4.8 },
  { make: "BMW", model: "i4", trimName: "eDrive40 M Sport", bodyType: "Saloon", fuel: "Electric", drivetrain: "RWD", doors: 4, seats: 5, bhp: 335, topSpeedMph: 118, zeroToSixtySecs: 5.5 },
  { make: "Mercedes-Benz", model: "C-Class", trimName: "C220d AMG Line", bodyType: "Saloon", fuel: "Diesel", drivetrain: "RWD", doors: 4, seats: 5, bhp: 200, topSpeedMph: 152, zeroToSixtySecs: 7.0 },
  { make: "Mercedes-Benz", model: "GLC", trimName: "300e AMG Line", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 313, topSpeedMph: 135, zeroToSixtySecs: 6.5 },
  { make: "Mercedes-Benz", model: "A-Class", trimName: "A200 AMG Line", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 163, topSpeedMph: 140, zeroToSixtySecs: 8.0 },
  { make: "Mercedes-Benz", model: "EQE", trimName: "350+ AMG Line", bodyType: "Saloon", fuel: "Electric", drivetrain: "RWD", doors: 4, seats: 5, bhp: 288, topSpeedMph: 130, zeroToSixtySecs: 6.0 },
  { make: "Audi", model: "A4", trimName: "35 TFSI S line", bodyType: "Saloon", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 5, bhp: 150, topSpeedMph: 140, zeroToSixtySecs: 8.9 },
  { make: "Audi", model: "Q5", trimName: "45 TFSI S line", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 265, topSpeedMph: 147, zeroToSixtySecs: 6.1 },
  { make: "Audi", model: "A3", trimName: "35 TFSI S line", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 139, zeroToSixtySecs: 8.4 },
  { make: "Audi", model: "Q3", trimName: "45 TFSI S line", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 230, topSpeedMph: 145, zeroToSixtySecs: 6.3 },
  { make: "Skoda", model: "Octavia", trimName: "SE L 1.5 TSI", bodyType: "Estate", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 139, zeroToSixtySecs: 8.5 },
  { make: "Skoda", model: "Kodiaq", trimName: "SE L 2.0 TSI", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 7, bhp: 190, topSpeedMph: 130, zeroToSixtySecs: 7.8 },
  { make: "Skoda", model: "Superb", trimName: "SE L 2.0 TDI", bodyType: "Estate", fuel: "Diesel", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 137, zeroToSixtySecs: 8.8 },
  { make: "Kia", model: "Sportage", trimName: "GT-Line 1.6 T-GDi", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 148, topSpeedMph: 121, zeroToSixtySecs: 9.5 },
  { make: "Kia", model: "EV6", trimName: "GT-Line RWD", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 226, topSpeedMph: 115, zeroToSixtySecs: 7.3 },
  { make: "Kia", model: "Ceed", trimName: "GT-Line 1.5 T-GDi", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 158, topSpeedMph: 130, zeroToSixtySecs: 8.5 },
  { make: "Hyundai", model: "Tucson", trimName: "Premium Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 230, topSpeedMph: 120, zeroToSixtySecs: 7.9 },
  { make: "Hyundai", model: "Ioniq 5", trimName: "Ultimate RWD", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 215, topSpeedMph: 114, zeroToSixtySecs: 7.3 },
  { make: "Hyundai", model: "i30", trimName: "N Line 1.5 T-GDi", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 158, topSpeedMph: 130, zeroToSixtySecs: 8.4 },
  { make: "Nissan", model: "Qashqai", trimName: "N-Connecta 1.3 DIG-T", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 158, topSpeedMph: 124, zeroToSixtySecs: 9.0 },
  { make: "Nissan", model: "Leaf", trimName: "N-Connecta", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 148, topSpeedMph: 90, zeroToSixtySecs: 7.9 },
  { make: "Nissan", model: "Juke", trimName: "N-Connecta DIG-T", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 114, topSpeedMph: 112, zeroToSixtySecs: 10.7 },
  { make: "Tesla", model: "Model 3", trimName: "Long Range", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 346, topSpeedMph: 145, zeroToSixtySecs: 4.2 },
  { make: "Tesla", model: "Model 3", trimName: "Performance", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 460, topSpeedMph: 162, zeroToSixtySecs: 3.1 },
  { make: "Tesla", model: "Model Y", trimName: "Long Range", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 384, topSpeedMph: 135, zeroToSixtySecs: 4.8 },
  { make: "Tesla", model: "Model Y", trimName: "Performance", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 450, topSpeedMph: 155, zeroToSixtySecs: 3.5 },
  { make: "Tesla", model: "Model S", trimName: "Plaid", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 1020, topSpeedMph: 200, zeroToSixtySecs: 2.1 },
  { make: "Tesla", model: "Model X", trimName: "Plaid", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 6, bhp: 1020, topSpeedMph: 163, zeroToSixtySecs: 2.5 },
  { make: "Tesla", model: "Cybertruck", trimName: "Cyberbeast", bodyType: "Pickup", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 845, topSpeedMph: 130, zeroToSixtySecs: 2.6 },
  { make: "Tesla", model: "Roadster", trimName: "Founders Series", bodyType: "Convertible", fuel: "Electric", drivetrain: "AWD", doors: 2, seats: 4, bhp: 1000, topSpeedMph: 250, zeroToSixtySecs: 1.1 },
  { make: "Mini", model: "Cooper", trimName: "Classic", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 3, seats: 4, bhp: 136, topSpeedMph: 130, zeroToSixtySecs: 8.1 },
  { make: "Mini", model: "Countryman", trimName: "C Exclusive", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 168, topSpeedMph: 132, zeroToSixtySecs: 8.3 },
  { make: "Mazda", model: "MX-5", trimName: "Sport 2.0", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 184, topSpeedMph: 136, zeroToSixtySecs: 6.5 },
  { make: "Mazda", model: "CX-5", trimName: "Takumi 2.0", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 163, topSpeedMph: 125, zeroToSixtySecs: 10.3 },
  { make: "Mazda", model: "3", trimName: "Homura 2.0", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 186, topSpeedMph: 134, zeroToSixtySecs: 8.1 },
  { make: "Volvo", model: "XC60", trimName: "B5 Ultra", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 250, topSpeedMph: 112, zeroToSixtySecs: 6.9 },
  { make: "Volvo", model: "XC40", trimName: "B3 Plus", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 161, topSpeedMph: 112, zeroToSixtySecs: 8.5 },
  { make: "Volvo", model: "EX30", trimName: "Ultra Single Motor", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 268, topSpeedMph: 112, zeroToSixtySecs: 5.1 },
  { make: "Land Rover", model: "Defender", trimName: "110 S D250", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 5, bhp: 249, topSpeedMph: 117, zeroToSixtySecs: 7.9 },
  { make: "Land Rover", model: "Range Rover Sport", trimName: "D300 Dynamic SE", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 5, bhp: 300, topSpeedMph: 145, zeroToSixtySecs: 6.6 },
  { make: "Land Rover", model: "Discovery", trimName: "S D250", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 7, bhp: 249, topSpeedMph: 120, zeroToSixtySecs: 7.7 },
  { make: "Peugeot", model: "308", trimName: "Allure 1.2 PureTech", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 130, topSpeedMph: 130, zeroToSixtySecs: 9.7 },
  { make: "Peugeot", model: "3008", trimName: "Allure Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 195, topSpeedMph: 140, zeroToSixtySecs: 8.0 },
  { make: "Renault", model: "Clio", trimName: "Techno TCe 90", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 90, topSpeedMph: 112, zeroToSixtySecs: 12.2 },
  { make: "Renault", model: "Austral", trimName: "Techno E-Tech", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 200, topSpeedMph: 108, zeroToSixtySecs: 8.4 },
  { make: "Renault", model: "Megane E-Tech", trimName: "Techno", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 218, topSpeedMph: 99, zeroToSixtySecs: 7.4 },
  { make: "Seat", model: "Leon", trimName: "FR 1.5 TSI", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 150, topSpeedMph: 137, zeroToSixtySecs: 8.4 },
  { make: "Cupra", model: "Formentor", trimName: "V2 2.0 TSI", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 310, topSpeedMph: 155, zeroToSixtySecs: 4.9 },
  { make: "Cupra", model: "Born", trimName: "V3", bodyType: "Hatchback", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 228, topSpeedMph: 99, zeroToSixtySecs: 6.6 },
  { make: "Fiat", model: "500e", trimName: "Icon", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 3, seats: 4, bhp: 118, topSpeedMph: 93, zeroToSixtySecs: 9.0 },
  { make: "Polestar", model: "2", trimName: "Long Range Dual Motor", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 408, topSpeedMph: 127, zeroToSixtySecs: 4.5 },
  { make: "Polestar", model: "4", trimName: "Long Range Dual Motor", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 544, topSpeedMph: 124, zeroToSixtySecs: 3.7 },
  { make: "Jaguar", model: "E-Pace", trimName: "R-Dynamic SE P250", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 249, topSpeedMph: 143, zeroToSixtySecs: 7.0 },
  { make: "Subaru", model: "WRX", trimName: "STI", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 271, topSpeedMph: 155, zeroToSixtySecs: 5.2 },
  { make: "Subaru", model: "BRZ", trimName: "S", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 231, topSpeedMph: 140, zeroToSixtySecs: 6.3 },
  { make: "Genesis", model: "GV70", trimName: "Sport", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 375, topSpeedMph: 149, zeroToSixtySecs: 4.8 },
  { make: "BYD", model: "Atto 3", trimName: "Design", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 99, zeroToSixtySecs: 7.3 },
  { make: "Rivian", model: "R1T", trimName: "Adventure", bodyType: "Pickup", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 835, topSpeedMph: 125, zeroToSixtySecs: 3.0 },
  { make: "Lucid", model: "Air", trimName: "Grand Touring", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 819, topSpeedMph: 168, zeroToSixtySecs: 3.0 },
  // Performance
  { make: "Porsche", model: "911", trimName: "Carrera S", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 444, topSpeedMph: 191, zeroToSixtySecs: 3.5 },
  { make: "Porsche", model: "911", trimName: "GT3", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 503, topSpeedMph: 198, zeroToSixtySecs: 3.2 },
  { make: "Porsche", model: "911", trimName: "Turbo S", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 641, topSpeedMph: 205, zeroToSixtySecs: 2.6 },
  { make: "Porsche", model: "Cayman", trimName: "GTS 4.0", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 394, topSpeedMph: 182, zeroToSixtySecs: 4.3 },
  { make: "Porsche", model: "Taycan", trimName: "Turbo", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 4, bhp: 671, topSpeedMph: 161, zeroToSixtySecs: 2.9 },
  { make: "Porsche", model: "Macan", trimName: "GTS", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 434, topSpeedMph: 169, zeroToSixtySecs: 4.3 },
  { make: "Ferrari", model: "488", trimName: "GTB", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 661, topSpeedMph: 205, zeroToSixtySecs: 3.0 },
  { make: "Ferrari", model: "Roma", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 612, topSpeedMph: 199, zeroToSixtySecs: 3.4 },
  { make: "Ferrari", model: "SF90 Stradale", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 986, topSpeedMph: 211, zeroToSixtySecs: 2.3 },
  { make: "Ferrari", model: "296 GTB", trimName: "Assetto Fiorano", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "RWD", doors: 2, seats: 2, bhp: 818, topSpeedMph: 205, zeroToSixtySecs: 2.9 },
  { make: "Lamborghini", model: "Huracán", trimName: "EVO", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 2, bhp: 631, topSpeedMph: 202, zeroToSixtySecs: 2.9 },
  { make: "Lamborghini", model: "Urus", trimName: "S", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 657, topSpeedMph: 190, zeroToSixtySecs: 3.3 },
  { make: "Lamborghini", model: "Revuelto", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 1001, topSpeedMph: 217, zeroToSixtySecs: 2.5 },
  { make: "McLaren", model: "720S", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 710, topSpeedMph: 212, zeroToSixtySecs: 2.8 },
  { make: "McLaren", model: "Artura", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "RWD", doors: 2, seats: 2, bhp: 671, topSpeedMph: 205, zeroToSixtySecs: 3.0 },
  { make: "McLaren", model: "P1", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "RWD", doors: 2, seats: 2, bhp: 903, topSpeedMph: 217, zeroToSixtySecs: 2.6 },
  { make: "Aston Martin", model: "DB12", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 671, topSpeedMph: 202, zeroToSixtySecs: 3.5 },
  { make: "Aston Martin", model: "Vantage", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 656, topSpeedMph: 202, zeroToSixtySecs: 3.4 },
  { make: "Aston Martin", model: "DB11", trimName: "V8 Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 503, topSpeedMph: 187, zeroToSixtySecs: 3.9 },
  { make: "Aston Martin", model: "DBS", trimName: "Superleggera", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 715, topSpeedMph: 211, zeroToSixtySecs: 3.4 },
  { make: "Aston Martin", model: "DBX", trimName: "707", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 697, topSpeedMph: 193, zeroToSixtySecs: 3.1 },
  { make: "Aston Martin", model: "Vanquish", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 824, topSpeedMph: 214, zeroToSixtySecs: 3.2 },
  { make: "BMW", model: "M3", trimName: "Competition", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 503, topSpeedMph: 155, zeroToSixtySecs: 3.8 },
  { make: "BMW", model: "M4", trimName: "Competition", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 503, topSpeedMph: 155, zeroToSixtySecs: 3.8 },
  { make: "BMW", model: "M2", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 453, topSpeedMph: 155, zeroToSixtySecs: 4.0 },
  { make: "BMW", model: "M5", trimName: "Competition", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 617, topSpeedMph: 155, zeroToSixtySecs: 3.2 },
  { make: "Mercedes-AMG", model: "C 63 S", trimName: "E Performance", bodyType: "Saloon", fuel: "Hybrid", drivetrain: "AWD", doors: 4, seats: 5, bhp: 671, topSpeedMph: 155, zeroToSixtySecs: 3.3 },
  { make: "Mercedes-AMG", model: "A 45 S", trimName: "4MATIC+", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 415, topSpeedMph: 168, zeroToSixtySecs: 3.9 },
  { make: "Mercedes-AMG", model: "GT 63", trimName: "S E Performance", bodyType: "Saloon", fuel: "Hybrid", drivetrain: "AWD", doors: 4, seats: 5, bhp: 831, topSpeedMph: 196, zeroToSixtySecs: 2.8 },
  { make: "Audi", model: "RS6", trimName: "Avant", bodyType: "Estate", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 591, topSpeedMph: 155, zeroToSixtySecs: 3.5 },
  { make: "Audi", model: "RS3", trimName: "Sportback", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 394, topSpeedMph: 155, zeroToSixtySecs: 3.8 },
  { make: "Audi", model: "R8", trimName: "V10 performance", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 2, bhp: 612, topSpeedMph: 205, zeroToSixtySecs: 3.1 },
  { make: "Audi", model: "RS Q8", trimName: "Vorsprung", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 592, topSpeedMph: 155, zeroToSixtySecs: 3.7 },
  { make: "Nissan", model: "GT-R", trimName: "Premium", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 562, topSpeedMph: 196, zeroToSixtySecs: 2.9 },
  { make: "Ford", model: "Mustang", trimName: "GT 5.0", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 450, topSpeedMph: 155, zeroToSixtySecs: 4.3 },
  { make: "Ford", model: "Focus ST", trimName: "Edition", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 280, topSpeedMph: 155, zeroToSixtySecs: 5.7 },
  { make: "Ford", model: "Mustang Mach-E", trimName: "GT", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 480, topSpeedMph: 124, zeroToSixtySecs: 3.5 },
  { make: "Chevrolet", model: "Corvette", trimName: "Stingray", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 490, topSpeedMph: 184, zeroToSixtySecs: 2.9 },
  { make: "Jaguar", model: "F-Type", trimName: "R", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 2, bhp: 575, topSpeedMph: 186, zeroToSixtySecs: 3.5 },
  { make: "Lotus", model: "Emira", trimName: "V6 First Edition", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 400, topSpeedMph: 180, zeroToSixtySecs: 4.2 },
  { make: "Alpine", model: "A110", trimName: "S", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 296, topSpeedMph: 162, zeroToSixtySecs: 4.2 },
  { make: "Honda", model: "Civic Type R", trimName: "FL5", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 4, bhp: 324, topSpeedMph: 171, zeroToSixtySecs: 5.2 },
  { make: "Volkswagen", model: "Golf R", trimName: "20 Years", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 328, topSpeedMph: 168, zeroToSixtySecs: 4.6 },
  { make: "Toyota", model: "GR Supra", trimName: "3.0 Pro", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 335, topSpeedMph: 155, zeroToSixtySecs: 4.1 },
  { make: "Toyota", model: "GR Yaris", trimName: "Circuit Pack", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 3, seats: 4, bhp: 257, topSpeedMph: 143, zeroToSixtySecs: 5.2 },
  { make: "Bentley", model: "Continental GT", trimName: "Speed", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 650, topSpeedMph: 208, zeroToSixtySecs: 3.5 },
  { make: "Rolls-Royce", model: "Ghost", trimName: "Black Badge", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 591, topSpeedMph: 155, zeroToSixtySecs: 4.3 },
  { make: "Maserati", model: "MC20", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 621, topSpeedMph: 202, zeroToSixtySecs: 2.9 },
  { make: "Rimac", model: "Nevera", trimName: "Base", bodyType: "Coupe", fuel: "Electric", drivetrain: "AWD", doors: 2, seats: 2, bhp: 1914, topSpeedMph: 258, zeroToSixtySecs: 1.7 },
  { make: "Bugatti", model: "Chiron", trimName: "Sport", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 2, bhp: 1479, topSpeedMph: 261, zeroToSixtySecs: 2.3 },
  // More makes & models
  { make: "Jeep", model: "Wrangler", trimName: "Rubicon", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 272, topSpeedMph: 112, zeroToSixtySecs: 7.3 },
  { make: "Jeep", model: "Grand Cherokee", trimName: "Summit Reserve", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 293, topSpeedMph: 140, zeroToSixtySecs: 7.0 },
  { make: "Jeep", model: "Avenger", trimName: "Altitude", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 154, topSpeedMph: 93, zeroToSixtySecs: 9.0 },
  { make: "Lexus", model: "RX", trimName: "450h F Sport", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 308, topSpeedMph: 124, zeroToSixtySecs: 7.6 },
  { make: "Lexus", model: "NX", trimName: "350h Premium", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 242, topSpeedMph: 124, zeroToSixtySecs: 7.7 },
  { make: "Lexus", model: "LC", trimName: "500", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 471, topSpeedMph: 168, zeroToSixtySecs: 4.4 },
  { make: "Lexus", model: "UX", trimName: "300e Premium", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 99, zeroToSixtySecs: 7.2 },
  { make: "Infiniti", model: "Q50", trimName: "Red Sport 400", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 400, topSpeedMph: 155, zeroToSixtySecs: 4.5 },
  { make: "Acura", model: "NSX", trimName: "Type S", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 600, topSpeedMph: 191, zeroToSixtySecs: 2.7 },
  { make: "Suzuki", model: "Swift", trimName: "Sport", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 129, topSpeedMph: 130, zeroToSixtySecs: 8.9 },
  { make: "Suzuki", model: "Jimny", trimName: "SZ5", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 3, seats: 4, bhp: 101, topSpeedMph: 90, zeroToSixtySecs: 12.5 },
  { make: "Suzuki", model: "Vitara", trimName: "SZ5 Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 129, topSpeedMph: 112, zeroToSixtySecs: 11.5 },
  { make: "Mitsubishi", model: "Outlander", trimName: "PHEV Exceed", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 223, topSpeedMph: 106, zeroToSixtySecs: 10.4 },
  { make: "Mitsubishi", model: "Eclipse Cross", trimName: "Exceed", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 163, topSpeedMph: 127, zeroToSixtySecs: 9.6 },
  { make: "Dacia", model: "Duster", trimName: "Journey TCe 130", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 130, topSpeedMph: 120, zeroToSixtySecs: 10.5 },
  { make: "Dacia", model: "Sandero", trimName: "Stepway Expression", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 90, topSpeedMph: 107, zeroToSixtySecs: 12.2 },
  { make: "Dacia", model: "Jogger", trimName: "Extreme Hybrid", bodyType: "MPV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 7, bhp: 140, topSpeedMph: 104, zeroToSixtySecs: 10.0 },
  { make: "SsangYong", model: "Korando", trimName: "Ultimate", bodyType: "SUV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 163, topSpeedMph: 118, zeroToSixtySecs: 10.5 },
  { make: "SsangYong", model: "Rexton", trimName: "Ultimate", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 5, seats: 7, bhp: 202, topSpeedMph: 120, zeroToSixtySecs: 9.5 },
  { make: "Isuzu", model: "D-Max", trimName: "V-Cross", bodyType: "Pickup", fuel: "Diesel", drivetrain: "AWD", doors: 4, seats: 5, bhp: 164, topSpeedMph: 112, zeroToSixtySecs: 12.5 },
  { make: "Ineos", model: "Grenadier", trimName: "Trialmaster", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 281, topSpeedMph: 99, zeroToSixtySecs: 8.6 },
  { make: "Fisker", model: "Ocean", trimName: "Extreme", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 550, topSpeedMph: 128, zeroToSixtySecs: 3.6 },
  { make: "NIO", model: "ET5", trimName: "Touring", bodyType: "Estate", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 483, topSpeedMph: 124, zeroToSixtySecs: 3.9 },
  { make: "XPENG", model: "G9", trimName: "Performance", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 551, topSpeedMph: 124, zeroToSixtySecs: 3.9 },
  { make: "Ora", model: "Funky Cat", trimName: "GT", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 171, topSpeedMph: 99, zeroToSixtySecs: 8.0 },
  { make: "MG", model: "MG4", trimName: "Trophy Extended Range", bodyType: "Hatchback", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 99, zeroToSixtySecs: 6.5 },
  { make: "MG", model: "Cyberster", trimName: "Trophy", bodyType: "Convertible", fuel: "Electric", drivetrain: "RWD", doors: 2, seats: 2, bhp: 503, topSpeedMph: 125, zeroToSixtySecs: 3.2 },
  { make: "MG", model: "ZS", trimName: "Trophy Hybrid+", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 194, topSpeedMph: 104, zeroToSixtySecs: 8.7 },
  { make: "Smart", model: "#1", trimName: "Premium", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 268, topSpeedMph: 112, zeroToSixtySecs: 5.9 },
  { make: "Smart", model: "#3", trimName: "Premium", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 268, topSpeedMph: 112, zeroToSixtySecs: 5.8 },
  { make: "Alpine", model: "A290", trimName: "GTS", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 218, topSpeedMph: 106, zeroToSixtySecs: 6.4 },
  { make: "Alfa Romeo", model: "Giulia", trimName: "Quadrifoglio", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 510, topSpeedMph: 191, zeroToSixtySecs: 3.8 },
  { make: "Alfa Romeo", model: "Stelvio", trimName: "Quadrifoglio", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 510, topSpeedMph: 176, zeroToSixtySecs: 3.6 },
  { make: "Alfa Romeo", model: "Tonale", trimName: "Veloce Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 276, topSpeedMph: 128, zeroToSixtySecs: 6.0 },
  { make: "Maserati", model: "Grecale", trimName: "Trofeo", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 530, topSpeedMph: 177, zeroToSixtySecs: 3.6 },
  { make: "Maserati", model: "GranTurismo", trimName: "Trofeo", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 542, topSpeedMph: 199, zeroToSixtySecs: 3.0 },
  { make: "Maserati", model: "Ghibli", trimName: "Trofeo", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 580, topSpeedMph: 203, zeroToSixtySecs: 3.8 },
  { make: "Cadillac", model: "CT5-V", trimName: "Blackwing", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 668, topSpeedMph: 198, zeroToSixtySecs: 3.4 },
  { make: "Cadillac", model: "Escalade", trimName: "Sport Platinum", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 7, bhp: 420, topSpeedMph: 125, zeroToSixtySecs: 6.1 },
  { make: "Cadillac", model: "Lyriq", trimName: "Sport", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 500, topSpeedMph: 118, zeroToSixtySecs: 4.6 },
  { make: "Chrysler", model: "300C", trimName: "S", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 363, topSpeedMph: 155, zeroToSixtySecs: 5.0 },
  { make: "Dodge", model: "Challenger", trimName: "Hellcat", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 5, bhp: 717, topSpeedMph: 199, zeroToSixtySecs: 3.4 },
  { make: "Dodge", model: "Durango", trimName: "SRT Hellcat", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 6, bhp: 710, topSpeedMph: 180, zeroToSixtySecs: 3.5 },
  { make: "Ram", model: "1500", trimName: "TRX", bodyType: "Pickup", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 702, topSpeedMph: 118, zeroToSixtySecs: 4.5 },
  { make: "GMC", model: "Hummer EV", trimName: "Edition 1", bodyType: "Pickup", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 1000, topSpeedMph: 106, zeroToSixtySecs: 3.0 },
  { make: "Buick", model: "Electra E5", trimName: "Avenir", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 543, topSpeedMph: 124, zeroToSixtySecs: 4.5 },
  { make: "Lincoln", model: "Navigator", trimName: "Black Label", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 7, bhp: 440, topSpeedMph: 130, zeroToSixtySecs: 5.5 },
  { make: "Lincoln", model: "Nautilus", trimName: "Hybrid Reserve", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 310, topSpeedMph: 120, zeroToSixtySecs: 6.5 },
  { make: "Pagani", model: "Huayra", trimName: "BC", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 791, topSpeedMph: 230, zeroToSixtySecs: 2.8 },
  { make: "Koenigsegg", model: "Jesko", trimName: "Absolut", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 1600, topSpeedMph: 300, zeroToSixtySecs: 2.5 },
  { make: "Gordon Murray", model: "T.50", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 1, bhp: 650, topSpeedMph: 225, zeroToSixtySecs: 2.8 },
  { make: "Ariel", model: "Atom", trimName: "4", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 0, seats: 2, bhp: 320, topSpeedMph: 162, zeroToSixtySecs: 2.8 },
  { make: "Caterham", model: "Seven", trimName: "620R", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 0, seats: 2, bhp: 310, topSpeedMph: 155, zeroToSixtySecs: 2.7 },
  { make: "Morgan", model: "Plus Six", trimName: "Coupe", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 335, topSpeedMph: 166, zeroToSixtySecs: 4.2 },
  { make: "Morgan", model: "Super 3", trimName: "Roadster", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 0, seats: 2, bhp: 118, topSpeedMph: 130, zeroToSixtySecs: 7.0 },
  { make: "TVR", model: "Griffith", trimName: "500", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 500, topSpeedMph: 200, zeroToSixtySecs: 3.9 },
  { make: "Noble", model: "M600", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 650, topSpeedMph: 225, zeroToSixtySecs: 3.0 },
  { make: "Radical", model: "SR3", trimName: "XXR", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 0, seats: 2, bhp: 440, topSpeedMph: 170, zeroToSixtySecs: 3.0 },
  { make: "BAC", model: "Mono", trimName: "R", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 0, seats: 1, bhp: 342, topSpeedMph: 170, zeroToSixtySecs: 2.6 },
  { make: "Lotus", model: "Eletre", trimName: "R", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 905, topSpeedMph: 160, zeroToSixtySecs: 2.8 },
  { make: "Lotus", model: "Emeya", trimName: "R", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 905, topSpeedMph: 159, zeroToSixtySecs: 2.8 },
  { make: "Porsche", model: "718 Boxster", trimName: "GTS 4.0", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 394, topSpeedMph: 182, zeroToSixtySecs: 4.3 },
  { make: "Porsche", model: "Panamera", trimName: "Turbo S", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 4, bhp: 620, topSpeedMph: 196, zeroToSixtySecs: 2.9 },
  { make: "Porsche", model: "Cayenne", trimName: "Turbo GT", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 650, topSpeedMph: 186, zeroToSixtySecs: 3.1 },
  { make: "Ferrari", model: "F8 Tributo", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 710, topSpeedMph: 211, zeroToSixtySecs: 2.9 },
  { make: "Ferrari", model: "Purosangue", trimName: "SUV", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 4, bhp: 715, topSpeedMph: 193, zeroToSixtySecs: 3.3 },
  { make: "Ferrari", model: "12Cilindri", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 819, topSpeedMph: 211, zeroToSixtySecs: 2.9 },
  { make: "Lamborghini", model: "Temerario", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 907, topSpeedMph: 213, zeroToSixtySecs: 2.7 },
  { make: "McLaren", model: "750S", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 740, topSpeedMph: 206, zeroToSixtySecs: 2.7 },
  { make: "McLaren", model: "GT", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 612, topSpeedMph: 203, zeroToSixtySecs: 3.1 },
  { make: "Aston Martin", model: "Valour", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 715, topSpeedMph: 214, zeroToSixtySecs: 3.3 },
  { make: "Aston Martin", model: "Valhalla", trimName: "Coupe", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 950, topSpeedMph: 217, zeroToSixtySecs: 2.5 },
  { make: "Bentley", model: "Flying Spur", trimName: "Speed", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 626, topSpeedMph: 207, zeroToSixtySecs: 3.7 },
  { make: "Bentley", model: "Bentayga", trimName: "Speed", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 626, topSpeedMph: 190, zeroToSixtySecs: 3.8 },
  { make: "Rolls-Royce", model: "Cullinan", trimName: "Black Badge", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 591, topSpeedMph: 155, zeroToSixtySecs: 4.7 },
  { make: "Rolls-Royce", model: "Spectre", trimName: "Coupe", bodyType: "Coupe", fuel: "Electric", drivetrain: "AWD", doors: 2, seats: 4, bhp: 577, topSpeedMph: 155, zeroToSixtySecs: 4.4 },
  { make: "Jaguar", model: "F-Pace", trimName: "SVR", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 542, topSpeedMph: 178, zeroToSixtySecs: 3.8 },
  { make: "Jaguar", model: "I-Pace", trimName: "EV400 HSE", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 395, topSpeedMph: 124, zeroToSixtySecs: 4.5 },
  { make: "Land Rover", model: "Range Rover", trimName: "Autobiography P530", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 523, topSpeedMph: 155, zeroToSixtySecs: 4.4 },
  { make: "Land Rover", model: "Range Rover Velar", trimName: "P400 R-Dynamic", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 400, topSpeedMph: 155, zeroToSixtySecs: 5.2 },
  { make: "Land Rover", model: "Discovery Sport", trimName: "Dynamic SE", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 247, topSpeedMph: 135, zeroToSixtySecs: 7.2 },
  { make: "Audi", model: "e-tron GT", trimName: "RS", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 637, topSpeedMph: 155, zeroToSixtySecs: 3.1 },
  { make: "Audi", model: "SQ7", trimName: "Vorsprung", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 7, bhp: 500, topSpeedMph: 155, zeroToSixtySecs: 4.5 },
  { make: "Audi", model: "TT RS", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 394, topSpeedMph: 155, zeroToSixtySecs: 3.6 },
  { make: "BMW", model: "XM", trimName: "Label Red", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 738, topSpeedMph: 155, zeroToSixtySecs: 3.7 },
  { make: "BMW", model: "iX", trimName: "M60", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 619, topSpeedMph: 155, zeroToSixtySecs: 3.6 },
  { make: "BMW", model: "Z4", trimName: "M40i", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 335, topSpeedMph: 155, zeroToSixtySecs: 3.9 },
  { make: "Mercedes-Benz", model: "G-Class", trimName: "AMG G 63", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 577, topSpeedMph: 137, zeroToSixtySecs: 4.3 },
  { make: "Mercedes-Benz", model: "S-Class", trimName: "S580e AMG Line", bodyType: "Saloon", fuel: "Hybrid", drivetrain: "AWD", doors: 4, seats: 5, bhp: 503, topSpeedMph: 155, zeroToSixtySecs: 5.1 },
  { make: "Mercedes-Benz", model: "CLE", trimName: "53 AMG", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 443, topSpeedMph: 155, zeroToSixtySecs: 4.2 },
  { make: "Mercedes-AMG", model: "SL 63", trimName: "4MATIC+", bodyType: "Convertible", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 577, topSpeedMph: 196, zeroToSixtySecs: 3.5 },
  { make: "Volkswagen", model: "Arteon", trimName: "R", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 316, topSpeedMph: 155, zeroToSixtySecs: 4.7 },
  { make: "Volkswagen", model: "ID.Buzz", trimName: "Pro", bodyType: "MPV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 90, zeroToSixtySecs: 9.9 },
  { make: "Volkswagen", model: "Touareg", trimName: "R", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 455, topSpeedMph: 155, zeroToSixtySecs: 5.0 },
  { make: "Toyota", model: "Prius", trimName: "Excel", bodyType: "Hatchback", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 220, topSpeedMph: 112, zeroToSixtySecs: 6.7 },
  { make: "Toyota", model: "Hilux", trimName: "Invincible X", bodyType: "Pickup", fuel: "Diesel", drivetrain: "AWD", doors: 4, seats: 5, bhp: 201, topSpeedMph: 109, zeroToSixtySecs: 10.7 },
  { make: "Toyota", model: "bZ4X", trimName: "Vision", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 214, topSpeedMph: 99, zeroToSixtySecs: 6.9 },
  { make: "Honda", model: "e:Ny1", trimName: "Advance", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 201, topSpeedMph: 99, zeroToSixtySecs: 7.6 },
  { make: "Honda", model: "NSX", trimName: "Type S", bodyType: "Coupe", fuel: "Hybrid", drivetrain: "AWD", doors: 2, seats: 2, bhp: 600, topSpeedMph: 191, zeroToSixtySecs: 2.9 },
  { make: "Nissan", model: "Ariya", trimName: "e-4ORCE Evolve", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 394, topSpeedMph: 124, zeroToSixtySecs: 5.1 },
  { make: "Nissan", model: "Z", trimName: "Nismo", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 420, topSpeedMph: 155, zeroToSixtySecs: 4.0 },
  { make: "Hyundai", model: "Ioniq 6", trimName: "Ultimate AWD", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 320, topSpeedMph: 115, zeroToSixtySecs: 5.0 },
  { make: "Hyundai", model: "Santa Fe", trimName: "Calligraphy Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 7, bhp: 212, topSpeedMph: 120, zeroToSixtySecs: 8.9 },
  { make: "Kia", model: "EV9", trimName: "GT-Line AWD", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 7, bhp: 378, topSpeedMph: 124, zeroToSixtySecs: 5.1 },
  { make: "Kia", model: "Stinger", trimName: "GT S", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 365, topSpeedMph: 167, zeroToSixtySecs: 4.7 },
  { make: "Skoda", model: "Enyaq", trimName: "vRS", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 295, topSpeedMph: 111, zeroToSixtySecs: 5.3 },
  { make: "Cupra", model: "Tavascan", trimName: "VZx", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 335, topSpeedMph: 112, zeroToSixtySecs: 5.4 },
  { make: "Seat", model: "Ateca", trimName: "FR Sport", bodyType: "SUV", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 188, topSpeedMph: 131, zeroToSixtySecs: 7.5 },
  { make: "Peugeot", model: "508", trimName: "PSE", bodyType: "Saloon", fuel: "Hybrid", drivetrain: "AWD", doors: 4, seats: 5, bhp: 360, topSpeedMph: 155, zeroToSixtySecs: 5.1 },
  { make: "Peugeot", model: "5008", trimName: "GT Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 7, bhp: 225, topSpeedMph: 140, zeroToSixtySecs: 8.5 },
  { make: "Citroën", model: "C5 Aircross", trimName: "Shine Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 225, topSpeedMph: 140, zeroToSixtySecs: 8.5 },
  { make: "Citroën", model: "ë-C4", trimName: "Max", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 154, topSpeedMph: 93, zeroToSixtySecs: 9.2 },
  { make: "Renault", model: "Scenic E-Tech", trimName: "Iconic", bodyType: "MPV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 215, topSpeedMph: 106, zeroToSixtySecs: 7.9 },
  { make: "Renault", model: "Rafale", trimName: "Atelier Alpine", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 300, topSpeedMph: 130, zeroToSixtySecs: 6.0 },
  { make: "Vauxhall", model: "Grandland", trimName: "Ultimate Hybrid", bodyType: "SUV", fuel: "Hybrid", drivetrain: "FWD", doors: 5, seats: 5, bhp: 224, topSpeedMph: 140, zeroToSixtySecs: 7.9 },
  { make: "Vauxhall", model: "Combo Life", trimName: "Ultimate", bodyType: "MPV", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 110, topSpeedMph: 109, zeroToSixtySecs: 12.5 },
  { make: "Ford", model: "Ranger", trimName: "Raptor", bodyType: "Pickup", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 288, topSpeedMph: 111, zeroToSixtySecs: 7.9 },
  { make: "Ford", model: "Explorer", trimName: "Premium Extended Range", bodyType: "SUV", fuel: "Electric", drivetrain: "RWD", doors: 5, seats: 5, bhp: 282, topSpeedMph: 112, zeroToSixtySecs: 6.3 },
  { make: "Volvo", model: "EX90", trimName: "Ultra Twin Motor", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 7, bhp: 402, topSpeedMph: 112, zeroToSixtySecs: 4.7 },
  { make: "Volvo", model: "V60", trimName: "T6 Recharge", bodyType: "Estate", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 350, topSpeedMph: 112, zeroToSixtySecs: 5.3 },
  { make: "Polestar", model: "3", trimName: "Long Range Dual Motor", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 489, topSpeedMph: 130, zeroToSixtySecs: 4.5 },
  { make: "Mini", model: "John Cooper Works", trimName: "Electric", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 3, seats: 4, bhp: 215, topSpeedMph: 124, zeroToSixtySecs: 6.6 },
  { make: "Mazda", model: "CX-60", trimName: "Takumi PHEV", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 323, topSpeedMph: 124, zeroToSixtySecs: 5.8 },
  { make: "Mazda", model: "RX-8", trimName: "R3", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 4, bhp: 228, topSpeedMph: 146, zeroToSixtySecs: 6.4 },
  { make: "Subaru", model: "Outback", trimName: "Touring XT", bodyType: "Estate", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 260, topSpeedMph: 130, zeroToSixtySecs: 6.1 },
  { make: "Subaru", model: "Solterra", trimName: "Touring", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 215, topSpeedMph: 99, zeroToSixtySecs: 6.9 },
  { make: "Genesis", model: "G70", trimName: "3.3T Sport", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 365, topSpeedMph: 167, zeroToSixtySecs: 4.5 },
  { make: "Genesis", model: "Electrified GV70", trimName: "Sport", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 483, topSpeedMph: 146, zeroToSixtySecs: 3.9 },
  { make: "Tesla", model: "Model S", trimName: "Long Range", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 670, topSpeedMph: 155, zeroToSixtySecs: 3.1 },
  { make: "Tesla", model: "Model X", trimName: "Long Range", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 6, bhp: 670, topSpeedMph: 155, zeroToSixtySecs: 3.7 },
  { make: "BYD", model: "Seal", trimName: "Excellence AWD", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 523, topSpeedMph: 112, zeroToSixtySecs: 3.7 },
  { make: "BYD", model: "Dolphin", trimName: "Comfort", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 174, topSpeedMph: 99, zeroToSixtySecs: 7.0 },
  { make: "BYD", model: "Seal U", trimName: "Design", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 215, topSpeedMph: 99, zeroToSixtySecs: 9.0 },
  { make: "Xiaomi", model: "SU7", trimName: "Max", bodyType: "Saloon", fuel: "Electric", drivetrain: "AWD", doors: 4, seats: 5, bhp: 663, topSpeedMph: 155, zeroToSixtySecs: 2.8 },
  { make: "Zeekr", model: "001", trimName: "Performance", bodyType: "Estate", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 536, topSpeedMph: 124, zeroToSixtySecs: 3.8 },
  { make: "Zeekr", model: "X", trimName: "Premium", bodyType: "SUV", fuel: "Electric", drivetrain: "AWD", doors: 5, seats: 5, bhp: 422, topSpeedMph: 112, zeroToSixtySecs: 3.6 },
  { make: "Abarth", model: "500e", trimName: "Turismo", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 3, seats: 4, bhp: 152, topSpeedMph: 96, zeroToSixtySecs: 6.9 },
  { make: "Abarth", model: "600e", trimName: "Scorpionissima", bodyType: "SUV", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 237, topSpeedMph: 124, zeroToSixtySecs: 5.9 },
  { make: "DS Automobiles", model: "DS 7", trimName: "E-TENSE 4x4 360", bodyType: "SUV", fuel: "Hybrid", drivetrain: "AWD", doors: 5, seats: 5, bhp: 360, topSpeedMph: 146, zeroToSixtySecs: 5.6 },
  { make: "DS Automobiles", model: "DS 4", trimName: "La Première", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 5, seats: 5, bhp: 180, topSpeedMph: 143, zeroToSixtySecs: 8.0 },
  { make: "Lancia", model: "Ypsilon", trimName: "Edizione Cassina", bodyType: "Hatchback", fuel: "Electric", drivetrain: "FWD", doors: 5, seats: 5, bhp: 154, topSpeedMph: 93, zeroToSixtySecs: 9.0 },
  { make: "Saab", model: "9-3", trimName: "Aero Convertible", bodyType: "Convertible", fuel: "Petrol", drivetrain: "FWD", doors: 2, seats: 4, bhp: 210, topSpeedMph: 143, zeroToSixtySecs: 7.5 },
  { make: "Saab", model: "9-5", trimName: "Aero", bodyType: "Saloon", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 5, bhp: 260, topSpeedMph: 155, zeroToSixtySecs: 6.5 },
  { make: "Holden", model: "Commodore", trimName: "SS V Redline", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 362, topSpeedMph: 155, zeroToSixtySecs: 4.9 },
  { make: "Opel", model: "Manta", trimName: "GSe ElektroMOD", bodyType: "Coupe", fuel: "Electric", drivetrain: "RWD", doors: 2, seats: 2, bhp: 147, topSpeedMph: 118, zeroToSixtySecs: 7.0 },
  { make: "Plymouth", model: "Barracuda", trimName: "Hemi Cuda", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 425, topSpeedMph: 130, zeroToSixtySecs: 5.5 },
  { make: "Pontiac", model: "Firebird", trimName: "Trans Am", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 310, topSpeedMph: 130, zeroToSixtySecs: 6.0 },
  { make: "Hummer", model: "H1", trimName: "Alpha", bodyType: "SUV", fuel: "Diesel", drivetrain: "AWD", doors: 4, seats: 4, bhp: 300, topSpeedMph: 84, zeroToSixtySecs: 13.0 },
  // More vintage classics
  { make: "Porsche", model: "911", trimName: "Carrera 3.2", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 231, topSpeedMph: 152, zeroToSixtySecs: 5.6, classicYear: 1986 },
  { make: "Porsche", model: "914", trimName: "2.0", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 100, topSpeedMph: 115, zeroToSixtySecs: 10.5, classicYear: 1973 },
  { make: "Aston Martin", model: "DB6", trimName: "MkII", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 282, topSpeedMph: 148, zeroToSixtySecs: 6.5, classicYear: 1969 },
  { make: "Aston Martin", model: "Lagonda", trimName: "Series 2", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 4, bhp: 280, topSpeedMph: 143, zeroToSixtySecs: 7.9, classicYear: 1978 },
  { make: "Jaguar", model: "XJ-S", trimName: "V12", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 285, topSpeedMph: 150, zeroToSixtySecs: 6.8, classicYear: 1977 },
  { make: "Jaguar", model: "Mk2", trimName: "3.8", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 220, topSpeedMph: 125, zeroToSixtySecs: 8.5, classicYear: 1965 },
  { make: "Ferrari", model: "365 GTB/4", trimName: "Daytona", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 352, topSpeedMph: 174, zeroToSixtySecs: 5.4, classicYear: 1971 },
  { make: "Ferrari", model: "288 GTO", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 400, topSpeedMph: 189, zeroToSixtySecs: 4.8, classicYear: 1985 },
  { make: "Lamborghini", model: "Espada", trimName: "Series III", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 350, topSpeedMph: 155, zeroToSixtySecs: 6.9, classicYear: 1973 },
  { make: "Lamborghini", model: "Jalpa", trimName: "3500", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 255, topSpeedMph: 155, zeroToSixtySecs: 6.0, classicYear: 1982 },
  { make: "Mercedes-Benz", model: "190SL", trimName: "Roadster", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 120, topSpeedMph: 107, zeroToSixtySecs: 13.0, classicYear: 1959 },
  { make: "Mercedes-Benz", model: "W123", trimName: "280CE", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 185, topSpeedMph: 124, zeroToSixtySecs: 10.0, classicYear: 1978 },
  { make: "BMW", model: "3.0 CSL", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 206, topSpeedMph: 137, zeroToSixtySecs: 7.0, classicYear: 1973 },
  { make: "BMW", model: "E30 M3", trimName: "Sport Evolution", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 235, topSpeedMph: 154, zeroToSixtySecs: 6.1, classicYear: 1990 },
  { make: "Alfa Romeo", model: "Montreal", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 200, topSpeedMph: 137, zeroToSixtySecs: 7.1, classicYear: 1972 },
  { make: "Alfa Romeo", model: "Alfetta GTV", trimName: "6", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 160, topSpeedMph: 130, zeroToSixtySecs: 8.5, classicYear: 1981 },
  { make: "Ford", model: "GT40", trimName: "MkI", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 400, topSpeedMph: 164, zeroToSixtySecs: 4.5, classicYear: 1966 },
  { make: "Ford", model: "Thunderbird", trimName: "Convertible", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 5, bhp: 300, topSpeedMph: 120, zeroToSixtySecs: 9.0, classicYear: 1957 },
  { make: "Chevrolet", model: "Corvette", trimName: "C3 Stingray", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 300, topSpeedMph: 130, zeroToSixtySecs: 6.5, classicYear: 1972 },
  { make: "Chevrolet", model: "Bel Air", trimName: "Hardtop", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 6, bhp: 220, topSpeedMph: 110, zeroToSixtySecs: 11.0, classicYear: 1957 },
  { make: "Dodge", model: "Viper", trimName: "RT/10", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 400, topSpeedMph: 165, zeroToSixtySecs: 4.5, classicYear: 1992 },
  { make: "Pontiac", model: "GTO", trimName: "The Judge", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 366, topSpeedMph: 120, zeroToSixtySecs: 6.0, classicYear: 1969 },
  { make: "Buick", model: "Riviera", trimName: "GS", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 5, bhp: 360, topSpeedMph: 120, zeroToSixtySecs: 7.0, classicYear: 1971 },
  { make: "Cadillac", model: "Eldorado", trimName: "Convertible", bodyType: "Convertible", fuel: "Petrol", drivetrain: "FWD", doors: 2, seats: 5, bhp: 375, topSpeedMph: 120, zeroToSixtySecs: 9.0, classicYear: 1976 },
  { make: "Triumph", model: "Stag", trimName: "Mk2", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 145, topSpeedMph: 117, zeroToSixtySecs: 9.5, classicYear: 1976 },
  { make: "Triumph", model: "Spitfire", trimName: "1500", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 71, topSpeedMph: 100, zeroToSixtySecs: 13.0, classicYear: 1975 },
  { make: "MG", model: "Midget", trimName: "1500", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 65, topSpeedMph: 95, zeroToSixtySecs: 14.0, classicYear: 1978 },
  { make: "MG", model: "TF", trimName: "1500", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 57, topSpeedMph: 85, zeroToSixtySecs: 18.0, classicYear: 1954 },
  { make: "Lotus", model: "Esprit", trimName: "S1", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 160, topSpeedMph: 138, zeroToSixtySecs: 6.8, classicYear: 1976 },
  { make: "Lotus", model: "Europa", trimName: "Twin Cam", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 105, topSpeedMph: 117, zeroToSixtySecs: 7.7, classicYear: 1971 },
  { make: "TVR", model: "3000M", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 150, topSpeedMph: 125, zeroToSixtySecs: 7.5, classicYear: 1975 },
  { make: "Reliant", model: "Scimitar", trimName: "GTE SE6", bodyType: "Estate", fuel: "Petrol", drivetrain: "RWD", doors: 3, seats: 4, bhp: 135, topSpeedMph: 118, zeroToSixtySecs: 9.5, classicYear: 1976 },
  { make: "Jensen", model: "Interceptor", trimName: "III", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 330, topSpeedMph: 140, zeroToSixtySecs: 7.0, classicYear: 1974 },
  { make: "AC", model: "Cobra", trimName: "427", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 425, topSpeedMph: 165, zeroToSixtySecs: 4.2, classicYear: 1966 },
  { make: "Shelby", model: "GT500", trimName: "KR", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 400, topSpeedMph: 130, zeroToSixtySecs: 5.5, classicYear: 1968 },
  { make: "Austin-Healey", model: "3000", trimName: "MkIII", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 148, topSpeedMph: 120, zeroToSixtySecs: 9.8, classicYear: 1965 },
  { make: "Sunbeam", model: "Tiger", trimName: "Mk1", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 164, topSpeedMph: 120, zeroToSixtySecs: 8.5, classicYear: 1965 },
  { make: "Fiat", model: "X1/9", trimName: "1500", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 85, topSpeedMph: 110, zeroToSixtySecs: 11.5, classicYear: 1979 },
  { make: "Fiat", model: "124 Spider", trimName: "2000", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 100, topSpeedMph: 110, zeroToSixtySecs: 11.0, classicYear: 1978 },
  { make: "Lancia", model: "Fulvia", trimName: "HF 1.6", bodyType: "Coupe", fuel: "Petrol", drivetrain: "FWD", doors: 2, seats: 4, bhp: 115, topSpeedMph: 112, zeroToSixtySecs: 9.5, classicYear: 1971 },
  { make: "Lancia", model: "Delta", trimName: "HF Integrale Evoluzione", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "AWD", doors: 5, seats: 5, bhp: 210, topSpeedMph: 137, zeroToSixtySecs: 5.7, classicYear: 1992 },
  { make: "Peugeot", model: "205", trimName: "GTI 1.9", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 3, seats: 5, bhp: 130, topSpeedMph: 128, zeroToSixtySecs: 7.8, classicYear: 1988 },
  { make: "Renault", model: "Alpine A310", trimName: "V6", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 150, topSpeedMph: 137, zeroToSixtySecs: 7.5, classicYear: 1977 },
  { make: "Opel", model: "GT", trimName: "1900", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 90, topSpeedMph: 115, zeroToSixtySecs: 11.5, classicYear: 1971 },
  { make: "NSU", model: "Ro 80", trimName: "Saloon", bodyType: "Saloon", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 5, bhp: 115, topSpeedMph: 112, zeroToSixtySecs: 12.5, classicYear: 1972 },
  { make: "Mazda", model: "Cosmo", trimName: "Sport", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 128, topSpeedMph: 115, zeroToSixtySecs: 8.5, classicYear: 1969 },
  { make: "Datsun", model: "240Z", trimName: "Fairlady", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 151, topSpeedMph: 125, zeroToSixtySecs: 8.0, classicYear: 1971 },
  { make: "Toyota", model: "2000GT", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 150, topSpeedMph: 135, zeroToSixtySecs: 8.4, classicYear: 1967 },
  { make: "Honda", model: "S800", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 70, topSpeedMph: 100, zeroToSixtySecs: 12.0, classicYear: 1968 },
  { make: "Nissan", model: "Skyline", trimName: "GT-R KPGC10", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 160, topSpeedMph: 124, zeroToSixtySecs: 8.0, classicYear: 1971 },
  { make: "Mitsubishi", model: "Lancer", trimName: "Evolution VI", bodyType: "Saloon", fuel: "Petrol", drivetrain: "AWD", doors: 4, seats: 5, bhp: 280, topSpeedMph: 137, zeroToSixtySecs: 4.8, classicYear: 1999 },
  { make: "Subaru", model: "Impreza", trimName: "22B STI", bodyType: "Coupe", fuel: "Petrol", drivetrain: "AWD", doors: 2, seats: 4, bhp: 280, topSpeedMph: 137, zeroToSixtySecs: 5.0, classicYear: 1998 },
  { make: "Volkswagen", model: "Karmann Ghia", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 50, topSpeedMph: 84, zeroToSixtySecs: 20.0, classicYear: 1971 },
  { make: "Volkswagen", model: "Type 2", trimName: "Microbus", bodyType: "MPV", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 7, bhp: 50, topSpeedMph: 70, zeroToSixtySecs: 25.0, classicYear: 1967 },
  { make: "Citroën", model: "SM", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "FWD", doors: 2, seats: 4, bhp: 178, topSpeedMph: 137, zeroToSixtySecs: 8.5, classicYear: 1972 },
  { make: "Citroën", model: "2CV", trimName: "Charleston", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 4, bhp: 29, topSpeedMph: 71, zeroToSixtySecs: 32.0, classicYear: 1981 },
  { make: "Saab", model: "99", trimName: "Turbo", bodyType: "Saloon", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 5, bhp: 145, topSpeedMph: 122, zeroToSixtySecs: 8.5, classicYear: 1978 },
  { make: "Volvo", model: "P1800", trimName: "ES", bodyType: "Estate", fuel: "Petrol", drivetrain: "RWD", doors: 3, seats: 4, bhp: 130, topSpeedMph: 112, zeroToSixtySecs: 10.5, classicYear: 1972 },
  { make: "Volvo", model: "Amazon", trimName: "122S", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 4, seats: 5, bhp: 115, topSpeedMph: 105, zeroToSixtySecs: 12.0, classicYear: 1966 },
  // Vintage classics
  { make: "Porsche", model: "911", trimName: "Carrera RS 2.7", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 210, topSpeedMph: 152, zeroToSixtySecs: 5.8, classicYear: 1973 },
  { make: "Porsche", model: "911", trimName: "Turbo 3.0", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 260, topSpeedMph: 155, zeroToSixtySecs: 5.2, classicYear: 1975 },
  { make: "Porsche", model: "911", trimName: "SC", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 180, topSpeedMph: 140, zeroToSixtySecs: 6.5, classicYear: 1978 },
  { make: "Porsche", model: "356", trimName: "Speedster", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 75, topSpeedMph: 100, zeroToSixtySecs: 12.0, classicYear: 1957 },
  { make: "Aston Martin", model: "DB5", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 282, topSpeedMph: 143, zeroToSixtySecs: 7.1, classicYear: 1964 },
  { make: "Aston Martin", model: "DB4", trimName: "GT", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 302, topSpeedMph: 152, zeroToSixtySecs: 6.4, classicYear: 1960 },
  { make: "Aston Martin", model: "DBS", trimName: "Vantage", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 325, topSpeedMph: 142, zeroToSixtySecs: 6.5, classicYear: 1969 },
  { make: "Aston Martin", model: "V8 Vantage", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 380, topSpeedMph: 168, zeroToSixtySecs: 5.2, classicYear: 1977 },
  { make: "Jaguar", model: "E-Type", trimName: "Series 3 V12", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 272, topSpeedMph: 146, zeroToSixtySecs: 6.4, classicYear: 1972 },
  { make: "Jaguar", model: "XK120", trimName: "Roadster", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 160, topSpeedMph: 120, zeroToSixtySecs: 10.0, classicYear: 1951 },
  { make: "Ferrari", model: "250 GTO", trimName: "Berlinetta", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 300, topSpeedMph: 174, zeroToSixtySecs: 5.5, classicYear: 1962 },
  { make: "Ferrari", model: "Dino 246 GT", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 195, topSpeedMph: 146, zeroToSixtySecs: 7.1, classicYear: 1972 },
  { make: "Ferrari", model: "308 GTB", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 255, topSpeedMph: 156, zeroToSixtySecs: 6.5, classicYear: 1977 },
  { make: "Lamborghini", model: "Miura", trimName: "P400 SV", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 380, topSpeedMph: 180, zeroToSixtySecs: 6.5, classicYear: 1971 },
  { make: "Lamborghini", model: "Countach", trimName: "LP400", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 375, topSpeedMph: 179, zeroToSixtySecs: 5.6, classicYear: 1974 },
  { make: "Mercedes-Benz", model: "300SL", trimName: "Gullwing", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 215, topSpeedMph: 160, zeroToSixtySecs: 8.8, classicYear: 1955 },
  { make: "Mercedes-Benz", model: "280SL", trimName: "Pagoda", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 170, topSpeedMph: 124, zeroToSixtySecs: 9.5, classicYear: 1970 },
  { make: "BMW", model: "2002", trimName: "Turbo", bodyType: "Saloon", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 170, topSpeedMph: 131, zeroToSixtySecs: 6.9, classicYear: 1974 },
  { make: "BMW", model: "M1", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 277, topSpeedMph: 162, zeroToSixtySecs: 5.6, classicYear: 1980 },
  { make: "Alfa Romeo", model: "Spider", trimName: "2000", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 131, topSpeedMph: 118, zeroToSixtySecs: 10.0, classicYear: 1971 },
  { make: "Alfa Romeo", model: "Giulia GT", trimName: "Junior", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 130, topSpeedMph: 115, zeroToSixtySecs: 10.5, classicYear: 1967 },
  { make: "Ford", model: "Escort", trimName: "RS2000", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 110, topSpeedMph: 113, zeroToSixtySecs: 8.8, classicYear: 1975 },
  { make: "Ford", model: "Capri", trimName: "2.8i", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 160, topSpeedMph: 127, zeroToSixtySecs: 7.9, classicYear: 1981 },
  { make: "Mini", model: "Cooper S", trimName: "Mk1", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "FWD", doors: 2, seats: 4, bhp: 76, topSpeedMph: 97, zeroToSixtySecs: 10.9, classicYear: 1967 },
  { make: "Lotus", model: "Elan", trimName: "S4", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 118, topSpeedMph: 118, zeroToSixtySecs: 7.5, classicYear: 1969 },
  { make: "Triumph", model: "TR6", trimName: "PI", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 150, topSpeedMph: 119, zeroToSixtySecs: 8.2, classicYear: 1972 },
  { make: "MG", model: "MGB", trimName: "Roadster", bodyType: "Convertible", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 95, topSpeedMph: 105, zeroToSixtySecs: 12.0, classicYear: 1970 },
  { make: "Chevrolet", model: "Camaro", trimName: "Z28", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 290, topSpeedMph: 130, zeroToSixtySecs: 6.5, classicYear: 1969 },
  { make: "Ford", model: "Mustang", trimName: "Boss 302", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 290, topSpeedMph: 118, zeroToSixtySecs: 6.5, classicYear: 1970 },
  { make: "Dodge", model: "Charger", trimName: "R/T 440", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 5, bhp: 375, topSpeedMph: 130, zeroToSixtySecs: 6.0, classicYear: 1969 },
  { make: "DeLorean", model: "DMC-12", trimName: "Coupe", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 130, topSpeedMph: 109, zeroToSixtySecs: 10.5, classicYear: 1981 },
  { make: "Lancia", model: "Stratos", trimName: "HF", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 2, bhp: 190, topSpeedMph: 143, zeroToSixtySecs: 6.8, classicYear: 1974 },
  { make: "Renault", model: "5 Turbo", trimName: "2", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "RWD", doors: 3, seats: 2, bhp: 160, topSpeedMph: 125, zeroToSixtySecs: 6.9, classicYear: 1980 },
  { make: "Volkswagen", model: "Beetle", trimName: "1303 S", bodyType: "Hatchback", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 50, topSpeedMph: 84, zeroToSixtySecs: 17.0, classicYear: 1973 },
  { make: "Citroën", model: "DS", trimName: "21 Pallas", bodyType: "Saloon", fuel: "Petrol", drivetrain: "FWD", doors: 4, seats: 5, bhp: 109, topSpeedMph: 109, zeroToSixtySecs: 14.0, classicYear: 1970 },
  { make: "Bentley", model: "Continental", trimName: "S2", bodyType: "Coupe", fuel: "Petrol", drivetrain: "RWD", doors: 2, seats: 4, bhp: 200, topSpeedMph: 117, zeroToSixtySecs: 12.0, classicYear: 1961 },
];

export const SEED_GARAGES: SeedGarage[] = [
  { name: "Midnight Motors", city: "Manchester", tagline: "Bay lights on past midnight." },
  { name: "Napwood Performance", city: "Leeds", tagline: "Family-run, loud exhausts welcome." },
  { name: "Coastline Cars", city: "Brighton", tagline: "Salt air and clean estates." },
  { name: "Peak District Picks", city: "Sheffield", tagline: "Weekend drives start here." },
  { name: "Brad's Bay", city: "Birmingham", tagline: "Brad's own floor — ask about the GT3." },
  { name: "Thames Valley Stock", city: "Reading", tagline: "Commuters and hot hatches." },
  { name: "Highland Horsepower", city: "Inverness", tagline: "Long roads, bigger boots." },
  { name: "Dockside Drives", city: "Liverpool", tagline: "Waterfront pick-ups and coupes." },
  { name: "Cotswold Classics", city: "Cheltenham", tagline: "Chrome, carburettors, and quiet Sundays." },
  { name: "Bay Classic Motors", city: "Bath", tagline: "Pre-80s specials kept honest." },
  { name: "Electric Avenue Garage", city: "Milton Keynes", tagline: "Quiet torque, loud smiles." },
  { name: "Tyne Tees Motors", city: "Newcastle", tagline: "North-east bargains and bay finds." },
  { name: "Cambrian Cars", city: "Cardiff", tagline: "Welsh roads, Welsh stock." },
  { name: "Solent Sports", city: "Southampton", tagline: "Soft-tops for the south coast." },
  { name: "Yorkshire Yellows", city: "York", tagline: "County colours and tidy estates." },
  { name: "Cornish Coast Autos", city: "Truro", tagline: "Sea mist and Saturday markets." },
  { name: "Capital Collection", city: "London", tagline: "City stock with showroom polish." },
  { name: "Midlands Motor Mart", city: "Coventry", tagline: "Heartland hatchbacks and heroes." },
  { name: "Border Bay", city: "Carlisle", tagline: "Scotland-bound touring cars." },
  { name: "Fenland Fleet", city: "Cambridge", tagline: "Flat roads, fast saloons." },
];

const COLOURS = [
  "Midnight Black",
  "Arctic White",
  "Racing Red",
  "British Racing Green",
  "Storm Grey",
  "Laser Blue",
  "Sunset Orange",
  "Silver",
  "Volcano Yellow",
  "Nardo Grey",
];

const OWNERS = [
  "Garage stock",
  "Alex M",
  "Sam Bay",
  "Jordan Lap",
  "Casey Apex",
  "Riley Torque",
  "Morgan Drift",
  "Priya Pace",
  "Chris Apex",
  "Dana Volt",
  "Elliot Grid",
  "Fran Circuit",
  "Brad's cousin",
  "Harper Lane",
  "Indy Coast",
];

const CLASSIC_GARAGE_NAMES = [
  "Cotswold Classics",
  "Bay Classic Motors",
  "Capital Collection",
  "Solent Sports",
] as const;

function pick<T>(items: T[], index: number): T {
  return items[index % items.length]!;
}

/** Deterministic made-up listings derived from the real model list. */
export function buildSeedListings(): SeedListing[] {
  const listings: SeedListing[] = [];
  let i = 0;
  for (const car of SEED_CAR_MODELS) {
    const garage = pick(SEED_GARAGES, i);
    const isRoadster = car.make === "Tesla" && car.model === "Roadster";
    const isClassic = typeof car.classicYear === "number";
    const isPerformance = car.bhp >= 300;
    const conditionType: "new" | "used" =
      isClassic ? "used" : isRoadster || i % 3 === 0 ? "new" : "used";
    const year = isClassic
      ? car.classicYear!
      : isRoadster
        ? 2026
        : conditionType === "new"
          ? 2025
          : 2016 + (i % 9);
    const mileage = isClassic
      ? 42000 + i * 900
      : isRoadster
        ? 26
        : conditionType === "new"
          ? 10 + (i % 40)
          : 8000 + i * 1700;
    const classicPremium = isClassic ? 120 + Math.floor((2026 - year) / 2) : 0;
    const baseCoins = isPerformance
      ? 180 + Math.floor(car.bhp / 4)
      : 35 + Math.floor(car.bhp / 5);
    const coinPrice = isRoadster
      ? 920
      : isClassic
        ? Math.max(80, baseCoins + classicPremium)
        : conditionType === "new"
          ? baseCoins + 40
          : baseCoins;
    const classicGarage = pick([...CLASSIC_GARAGE_NAMES], i);
    listings.push({
      make: car.make,
      model: car.model,
      trimName: car.trimName,
      garageName: isRoadster ? "Brad's Bay" : isClassic ? classicGarage : garage.name,
      conditionType,
      year,
      colour: isRoadster
        ? "Storm Grey"
        : isClassic
          ? pick(
              ["British Racing Green", "Racing Red", "Arctic White", "Silver", "Midnight Black"],
              i,
            )
          : pick(COLOURS, i * 3),
      mileage,
      coinPrice,
      ownerLabel: conditionType === "new" ? "Garage stock" : pick(OWNERS, i + 2),
    });

    // Second listing for popular/performance/classic cars (Roadster stays a single 2026 floor car)
    if (!isRoadster && (isPerformance || isClassic || i % 3 === 0)) {
      const garage2 = pick(SEED_GARAGES, i + 2);
      listings.push({
        make: car.make,
        model: car.model,
        trimName: car.trimName,
        garageName: garage2.name,
        conditionType: "used",
        year: isClassic ? Math.max(1950, car.classicYear! + (i % 3) - 1) : 2018 + (i % 6),
        colour: pick(COLOURS, i * 5 + 1),
        mileage: isClassic ? 55000 + i * 1100 : 12000 + i * 2200,
        coinPrice: Math.max(20, coinPrice - 25),
        ownerLabel: pick(OWNERS, i + 5),
      });
    }

    // Third listing on every other performance/classic car for denser garage floors
    if (!isRoadster && (isPerformance || isClassic) && i % 2 === 0) {
      const garage3 = pick(SEED_GARAGES, i + 4);
      listings.push({
        make: car.make,
        model: car.model,
        trimName: car.trimName,
        garageName: garage3.name,
        conditionType: "used",
        year: isClassic ? Math.max(1950, car.classicYear! - (i % 2)) : 2019 + (i % 5),
        colour: pick(COLOURS, i * 7 + 2),
        mileage: isClassic ? 68000 + i * 800 : 18000 + i * 1500,
        coinPrice: Math.max(25, coinPrice - 40),
        ownerLabel: pick(OWNERS, i + 7),
      });
    }
    i += 1;
  }
  return listings;
}
