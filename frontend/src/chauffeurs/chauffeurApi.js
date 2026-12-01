import { api } from "../api";

export const chauffeurApi = {
  async dashboard() {
    return await api("/chauffeur/dashboard");
  },

  async trajets() {
    return await api("/chauffeur/trajet");
  },

  async gps(trajetId, position) {
    return await api("/chauffeur/gps", {
      method: "POST",
      body: {
        trajet_id: trajetId,
        latitude: position.latitude,
        longitude: position.longitude,
        precision_m: position.precision_m,
        vitesse: position.vitesse,
      },
    });
  },
};