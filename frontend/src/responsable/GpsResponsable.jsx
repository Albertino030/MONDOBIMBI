import { useCallback, useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../api'

const CENTRE_MADAGASCAR = [-18.8792, 47.5079]

function AjusterCarte({ positions }) {
  const map = useMap()

  useEffect(() => {
    if (positions.length === 1) {
      map.setView(
        [Number(positions[0].latitude), Number(positions[0].longitude)],
        15
      )
    } else if (positions.length > 1) {
      const bornes = positions.map(p => [
        Number(p.latitude),
        Number(p.longitude),
      ])
      map.fitBounds(bornes, { padding: [40, 40], maxZoom: 15 })
    }
  }, [positions, map])

  return null
}

export default function GpsResponsable() {
  const [positions, setPositions] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [actualisation, setActualisation] = useState(null)

  const chargerPositions = useCallback(async () => {
    try {
      const resultat = await api('/responsable/gps')
      const donnees = Array.isArray(resultat.data) ? resultat.data : []

      setPositions(
        donnees.filter(p =>
          Number.isFinite(Number(p.latitude)) &&
          Number.isFinite(Number(p.longitude))
        )
      )
      setErreur('')
      setActualisation(new Date())
    } catch (e) {
      setErreur(e.message || 'Impossible de charger les positions GPS.')
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    chargerPositions()
    const intervalle = setInterval(chargerPositions, 15000)
    return () => clearInterval(intervalle)
  }, [chargerPositions])

  return (
    <div style={{ padding: 20 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 18
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Localisation GPS</h1>
          <p style={{ color: '#64748b', marginTop: 6 }}>
            Suivi des positions réelles des bus de votre réseau
          </p>
        </div>

        <button
          type="button"
          onClick={chargerPositions}
          style={{
            padding: '10px 16px',
            border: 0,
            borderRadius: 8,
            background: '#2563eb',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          Actualiser
        </button>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 16
      }}>
        <div style={{
          background: '#eff6ff',
          padding: '12px 18px',
          borderRadius: 10
        }}>
          <strong style={{ fontSize: 22, color: '#1d4ed8' }}>
            {positions.length}
          </strong>
          <div>Bus avec position GPS</div>
        </div>

        <div style={{
          background: '#f8fafc',
          padding: '12px 18px',
          borderRadius: 10
        }}>
          <strong>
            {actualisation
              ? actualisation.toLocaleTimeString('fr-FR')
              : '—'}
          </strong>
          <div>Dernière actualisation</div>
        </div>
      </div>

      {erreur && (
        <div style={{
          padding: 12,
          marginBottom: 12,
          borderRadius: 8,
          background: '#fef2f2',
          color: '#b91c1c'
        }}>
          {erreur}
        </div>
      )}

      {chargement && <p>Chargement des positions GPS...</p>}

      {!chargement && !erreur && positions.length === 0 && (
        <p style={{
          padding: 14,
          background: '#fffbeb',
          borderRadius: 8,
          color: '#92400e'
        }}>
          Aucune position GPS reçue pour le moment. Le chauffeur doit
          démarrer le GPS depuis son espace pour apparaître sur la carte.
        </p>
      )}

      <div style={{
        height: 'min(65vh, 650px)',
        minHeight: 380,
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid #e2e8f0'
      }}>
        <MapContainer
          center={CENTRE_MADAGASCAR}
          zoom={6}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <AjusterCarte positions={positions} />

          {positions.map(position => (
            <CircleMarker
              key={position.id}
              center={[
                Number(position.latitude),
                Number(position.longitude)
              ]}
              radius={10}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: '#2563eb',
                fillOpacity: 1
              }}
            >
              <Popup>
                <strong>Bus {position.code || position.bus_id}</strong>
                <br />
                Immatriculation : {position.immatriculation || 'Non renseignée'}
                <br />
                Vitesse : {position.vitesse ?? '—'} km/h
                <br />
                Latitude : {position.latitude}
                <br />
                Longitude : {position.longitude}
                <br />
                Dernière position : {position.horodatage || '—'}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <p style={{ color: '#64748b', fontSize: 12, marginTop: 10 }}>
        Actualisation automatique toutes les 15 secondes. La carte affiche
        uniquement les positions transmises par les chauffeurs.
      </p>
    </div>
  )
}
