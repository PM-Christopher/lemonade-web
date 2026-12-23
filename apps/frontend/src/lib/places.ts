// Google Places helpers: load the script once, and turn a place into our state and LGA names.

export interface AddressComponent {
  longText: string;
  shortText?: string;
  types: string[];
}

export interface PickedPlace {
  address: string;
  state: string;
  lga: string;
}

interface LocationState {
  name: string;
  lgas: string[];
}

const plain = (value: string) =>
  value
    .toLowerCase()
    .replace(/\b(state|local government( area)?|lga)\b/g, "")
    .replace(/[^a-z0-9]/g, "");

/** Picks our state and LGA out of a Google place, or leaves them blank when nothing matches. */
export function matchPlace(
  address: string,
  components: AddressComponent[],
  states: LocationState[],
): PickedPlace {
  const names = components.filter((part) => !part.types.includes("country")).map((p) => p.longText);
  const stateName = components.find((part) => part.types.includes("administrative_area_level_1"));
  const wanted = plain(stateName?.longText ?? "");
  const state =
    states.find((item) => wanted !== "" && plain(item.name) === wanted) ??
    states.find((item) => names.some((name) => plain(name) === plain(item.name)));

  const lga = state?.lgas.find((candidate) =>
    names.some((name) => plain(name) === plain(candidate)),
  );

  return { address, state: state?.name ?? "", lga: lga ?? "" };
}

// The slice of the Maps script this app uses.
export interface PlacesLibrary {
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (request: {
      input: string;
      includedRegionCodes?: string[];
      sessionToken?: unknown;
    }) => Promise<{
      suggestions: Array<{
        placePrediction: {
          text: { toString(): string };
          toPlace: () => {
            fetchFields: (request: { fields: string[] }) => Promise<unknown>;
            formattedAddress?: string;
            addressComponents?: AddressComponent[];
          };
        };
      }>;
    }>;
  };
  AutocompleteSessionToken: new () => unknown;
}

declare global {
  interface Window {
    google?: { maps?: { importLibrary: (name: string) => Promise<unknown> } };
  }
}

let loading: Promise<PlacesLibrary> | null = null;

/** Loads Google Maps once. Resolves to the Places library, or rejects if it cannot load. */
export function loadPlaces(apiKey: string): Promise<PlacesLibrary> {
  if (loading) return loading;

  loading = new Promise<PlacesLibrary>((resolve, reject) => {
    const ready = () =>
      window.google?.maps
        ?.importLibrary("places")
        .then((library) => resolve(library as PlacesLibrary), reject);

    if (window.google?.maps?.importLibrary) {
      ready();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&loading=async&v=weekly`;
    script.async = true;
    script.onload = ready;
    script.onerror = () => {
      loading = null;
      reject(new Error("Google Maps could not load"));
    };
    document.head.appendChild(script);
  });

  return loading;
}
