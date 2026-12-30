// Tout ce que le site sait de l'API Java.

export type Status = "REGISTERED" | "ASSIGNED" | "IN_TRANSIT" | "DELIVERED" | "RETURNED";
export type ParcelType = "Standard" | "Fragile" | "Réfrigéré";

export type User = { id: string; name: string; role: "Client" | "Livreur" | "Administrateur" };
export type Courier = User & { vehicle: keyof typeof vehicles };
/** Un compte vu par l'administrateur : seul un livreur a un véhicule. */
export type Account = User & { vehicle?: Courier["vehicle"] };

export type Parcel = {
  id: string;
  type: ParcelType;
  recipientName: string;
  city: keyof typeof cities;
  weight: number;
  declaredValue?: number; // colis fragile seulement
  fee: number;
  status: Status;
  customer: User;
  courier: Courier | null;
  events: { status: Status; date: string }[];
};

export const cities = {
  CASABLANCA: "Casablanca",
  RABAT: "Rabat",
  MARRAKECH: "Marrakech",
  FES: "Fès",
  TANGER: "Tanger",
  AGADIR: "Agadir",
  OUJDA: "Oujda",
};

export const vehicles = {
  BIKE: { label: "Vélo", maxWeight: 10, maxParcels: 3 },
  SCOOTER: { label: "Scooter", maxWeight: 25, maxParcels: 5 },
  VAN: { label: "Camionnette", maxWeight: 500, maxParcels: 20 },
};

export const statusLabels: Record<Status, string> = {
  REGISTERED: "Enregistré",
  ASSIGNED: "Confié au livreur",
  IN_TRANSIT: "En route",
  DELIVERED: "Livré",
  RETURNED: "Retourné",
};

export const isActive = (parcel: Parcel) => parcel.status === "ASSIGNED" || parcel.status === "IN_TRANSIT";

/** Une erreur envoyée par Java : le nom de l'exception et son message. */
export class ApiError extends Error {
  constructor(
    public exception: string,
    message: string,
  ) {
    super(message);
  }
}

async function read<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (response.ok) return (text ? JSON.parse(text) : null) as T;
  try {
    const error = JSON.parse(text);
    if (error.exception) throw new ApiError(error.exception, error.message);
  } catch (error) {
    if (error instanceof ApiError) throw error;
  }
  throw new ApiError("Service indisponible", "L'API Java ne répond pas. Vérifiez qu'elle est démarrée.");
}

export async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const query = new URLSearchParams(params).toString();
  return read<T>(await fetch(`/api${path}${query ? `?${query}` : ""}`, { cache: "no-store" }));
}

async function send<T>(method: string, path: string, params: Record<string, string>): Promise<T> {
  return read<T>(await fetch(`/api${path}`, { method, body: new URLSearchParams(params) }));
}

export const post = <T>(path: string, params: Record<string, string> = {}) => send<T>("POST", path, params);
export const put = <T>(path: string, params: Record<string, string>) => send<T>("PUT", path, params);

export async function del(path: string): Promise<void> {
  await read<null>(await fetch(`/api${path}`, { method: "DELETE" }));
}

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError("Connexion impossible", "Le site ne répond pas.");
}
