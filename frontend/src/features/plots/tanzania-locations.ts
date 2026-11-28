export interface TanzaniaDistrict {
  name: string;
  center: [number, number]; // [longitude, latitude]
  wards: readonly string[];
}

export interface TanzaniaRegion {
  name: string;
  center: [number, number]; // [longitude, latitude]
  districts: readonly TanzaniaDistrict[];
}

/**
 * Proposed launch regions from project-context.md with representative districts,
 * wards, and WGS 84 [longitude, latitude] centers for map navigation.
 */
export const TANZANIA_REGIONS: readonly TanzaniaRegion[] = [
  {
    name: "Dar es Salaam",
    center: [39.2083, -6.7924],
    districts: [
      {
        name: "Kigamboni",
        center: [39.322, -6.885],
        wards: ["Kibada", "Kisarawe II", "Mjimwema", "Gezaulole", "Somangila"],
      },
      {
        name: "Kinondoni",
        center: [39.216, -6.742],
        wards: ["Bunju", "Mabwepande", "Wazo", "Kawe", "Kunduchi"],
      },
      {
        name: "Ubungo",
        center: [39.182, -6.788],
        wards: ["Goba", "Mbezi", "Kimara", "Kwembe", "Msigani"],
      },
      {
        name: "Ilala",
        center: [39.218, -6.865],
        wards: ["Chanika", "Msongola", "Pugu", "Kivule", "Buyuni"],
      },
      {
        name: "Temeke",
        center: [39.261, -6.889],
        wards: ["Chamazi", "Toangoma", "Mbagala", "Charambe"],
      },
    ],
  },
  {
    name: "Dodoma",
    center: [35.7516, -6.163],
    districts: [
      {
        name: "Dodoma Urban",
        center: [35.7516, -6.163],
        wards: ["Njedengwa", "Ihumwa", "Nala", "Kikuyu", "Iyumbu", "Mtumba"],
      },
      {
        name: "Chamwino",
        center: [36.026, -6.106],
        wards: ["Buigiri", "Chilonwa", "Mlowa Barabarani"],
      },
    ],
  },
  {
    name: "Arusha",
    center: [36.683, -3.3869],
    districts: [
      {
        name: "Arusha City",
        center: [36.683, -3.3869],
        wards: ["Olasiti", "Moshono", "Muriet", "Terat", "Lemara"],
      },
      {
        name: "Arumeru",
        center: [36.795, -3.376],
        wards: ["Usa River", "Ngaramtoni", "Tengeru", "Kisongo"],
      },
    ],
  },
  {
    name: "Mwanza",
    center: [32.9175, -2.5164],
    districts: [
      {
        name: "Ilemela",
        center: [32.929, -2.473],
        wards: ["Buswelu", "Kiseke", "Nyakato", "Pasiansi"],
      },
      {
        name: "Nyamagana",
        center: [32.905, -2.536],
        wards: ["Buhongwa", "Lwanhima", "Mahina", "Mkuyuni"],
      },
    ],
  },
  {
    name: "Pwani",
    center: [38.921, -6.774],
    districts: [
      {
        name: "Kibaha",
        center: [38.918, -6.766],
        wards: ["Maili Moja", "Picha ya Ndege", "Tumbi", "Visiga"],
      },
      {
        name: "Bagamoyo",
        center: [38.904, -6.442],
        wards: ["Dunda", "Magomeni", "Mapinga", "Kerege"],
      },
    ],
  },
  {
    name: "Morogoro",
    center: [37.6612, -6.8278],
    districts: [
      {
        name: "Morogoro Municipal",
        center: [37.6612, -6.8278],
        wards: ["Kihonda", "Bigwa", "Mazimbu", "Lukobe"],
      },
    ],
  },
  {
    name: "Tanga",
    center: [39.1023, -5.0689],
    districts: [
      {
        name: "Tanga City",
        center: [39.1023, -5.0689],
        wards: ["Mabokweni", "Mzingani", "Pongwe", "Nguvumali"],
      },
    ],
  },
  {
    name: "Mbeya",
    center: [33.4608, -8.9094],
    districts: [
      {
        name: "Mbeya City",
        center: [33.4608, -8.9094],
        wards: ["Uyole", "Iwambi", "Iyela", "Nsalaga"],
      },
    ],
  },
] as const;

export function findLocationCenter(
  regionName: string,
  districtName?: string,
): [number, number] {
  const region = TANZANIA_REGIONS.find(
    (r) => r.name.toLowerCase() === regionName.toLowerCase(),
  );
  if (!region) {
    return [35.7516, -6.163]; // Central Tanzania (Dodoma) fallback
  }
  if (districtName) {
    const district = region.districts.find(
      (d) => d.name.toLowerCase() === districtName.toLowerCase(),
    );
    if (district) {
      return district.center;
    }
  }
  return region.center;
}

