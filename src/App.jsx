import { useState, useEffect } from 'react'
import { DAYS, TODO, OPCIONES, FAVORITOS } from './data.js'
import heroImg from './assets/hero.jpg'

const TODO_STORAGE_KEY = 'hm-todo-done-v1'

function loadDone() {
  try {
    return JSON.parse(localStorage.getItem(TODO_STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function timeLine(a) {
  const parts = []
  if (a.meetingTime) {
    parts.push(a.meetingPlace ? `${a.meetingTime} · ${a.meetingPlace}` : a.meetingTime)
  }
  if (a.startEnd) parts.push(a.startEnd)
  return parts.join(' · ')
}

function ActivityButton({ activity, onOpen }) {
  const cls =
    'tour-item tour-item--tappable' +
    (activity.travel ? ' tour-item--travel' : '') +
    (activity.link ? ' tour-item--booking' : '') +
    (activity.extra ? ' tour-item--extra' : '')
  const tl = timeLine(activity)
  return (
    <button className={cls} onClick={() => onOpen(activity)}>
      <div className="tour-name">
        {activity.extra && <span className="tour-extra">Extra</span>}
        {activity.actionBadge && <span className="tour-rebook">{activity.actionBadge}</span>}
        {activity.name}
        <span className="tour-tap-hint">›</span>
      </div>
      {activity.operator && <div className="tour-operator">{activity.operator}</div>}
      {tl && <div className="tour-time">{tl}</div>}
      {activity.link && <span className="tour-reserva">Reserva</span>}
    </button>
  )
}

function DayCard({ day, onOpen }) {
  return (
    <div className="day-card">
      <div className="day-card-header">
        <div className="day-date-block">
          <div className="day-month">{day.month}</div>
          <div className="day-num">{day.num}</div>
          <div className="day-dow">{day.dow}</div>
        </div>
        <div className="day-port-block">
          <div className="day-port">{day.port}</div>
          <span className={`day-type-badge type-${day.type}`}>{day.typeLabel}</span>
        </div>
        {day.mapsUrl && (
          <a
            className="day-maps-btn"
            href={day.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Abrir la ruta completa del día en Google Maps"
          >
            🧭 Ruta del día
          </a>
        )}
      </div>
      <div className="day-card-body">
        <div>
          <div className="tours-label">Actividades del día</div>
          {day.activities.map((a, i) => (
            <ActivityButton key={i} activity={a} onOpen={onOpen} />
          ))}
        </div>
        {day.weather && (
          <div className="weather-row">
            <span className="weather-emoji">{day.weather.i}</span>
            <span className="weather-temps">{day.weather.t}</span>
            <span className="weather-desc">{day.weather.d}</span>
            <span className="weather-src">promedio histórico</span>
          </div>
        )}
        <div className="notes-row">
          <div className="notes-label">Notas</div>
          <div>{day.notes}</div>
        </div>
      </div>
    </div>
  )
}

function TodoList() {
  const [done, setDone] = useState(loadDone)

  useEffect(() => {
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(done))
  }, [done])

  const toggle = (key) => setDone((prev) => ({ ...prev, [key]: !prev[key] }))

  const totalItems = TODO.reduce((sum, g) => sum + g.items.length, 0)
  const doneCount = TODO.reduce(
    (sum, g) => sum + g.items.filter((_, i) => done[`${g.city}-${i}`]).length,
    0
  )

  return (
    <div className="todo-page">
      <div className="todo-hero">
        <div className="todo-title">To Do List</div>
        <div className="todo-progress-bar">
          <div
            className="todo-progress-fill"
            style={{ width: totalItems ? `${(doneCount / totalItems) * 100}%` : '0%' }}
          />
        </div>
        <div className="todo-progress-label">{doneCount} de {totalItems} completado{doneCount === 1 ? '' : 's'}</div>
      </div>

      {TODO.map((group) => (
        <div className="todo-section" key={group.city}>
          <div className="todo-section-title">{group.city}</div>
          {group.items.map((item, i) => {
            const key = `${group.city}-${i}`
            const isDone = !!done[key]
            return (
              <div
                key={key}
                className={'todo-item' + (isDone ? ' todo-item--done' : '')}
                onClick={() => toggle(key)}
              >
                <input type="checkbox" checked={isDone} readOnly />
                <span className="todo-item-text">{item}</span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const COMER_TIPOS = [
  ['cafe', 'Café'],
  ['casual', 'Casual · panadería · helado · froyo'],
  ['brunch', 'Brunch'],
  ['almuerzo', 'Almuerzo'],
  ['cena', 'Cena'],
  ['bar', 'Bar'],
]

function OptionItems({ items }) {
  if (!items || items.length === 0) return <div className="opt-empty">Sin opciones todavía</div>
  return items.map((it, i) => (
    <div className="opt-item" key={i}>
      <div className="opt-name">{it.name}</div>
      {it.note && <div className="opt-note">{it.note}</div>}
      {it.link && (
        <a className="opt-link" href={it.link} target="_blank" rel="noopener noreferrer">
          Ver
        </a>
      )}
    </div>
  ))
}

function OptionGroup({ label, items }) {
  return (
    <div className="opt-group">
      <div className="opt-label">{label}</div>
      <OptionItems items={items} />
    </div>
  )
}

function ComerGroup({ comer }) {
  return (
    <div className="opt-group">
      <div className="opt-label">Para comer</div>
      {COMER_TIPOS.filter(([key]) => key !== 'casual' || (comer.casual && comer.casual.length > 0)).map(([key, label]) => (
        <div className="opt-sub" key={key}>
          <div className="opt-sublabel">{label}</div>
          <OptionItems items={comer[key]} />
        </div>
      ))}
    </div>
  )
}

function Opciones() {
  return (
    <div className="todo-page">
      <div className="todo-hero">
        <div className="todo-title">Opciones</div>
        <div className="todo-progress-label">
          Lugares para comer y actividades posibles, por destino. Se va llenando sobre la marcha.
        </div>
      </div>

      {OPCIONES.map((group) => (
        <div className="todo-section" key={group.city}>
          <div className="todo-section-title">{group.city}</div>
          <ComerGroup comer={group.comer} />
          <OptionGroup label="Actividades" items={group.actividades} />
        </div>
      ))}
    </div>
  )
}

function Favoritos() {
  return (
    <div className="todo-page">
      <div className="todo-hero">
        <div className="todo-title">Favoritos</div>
        <div className="todo-progress-label">
          Restaurantes y bares donde fuimos y nos gustaron, para recomendar.
        </div>
      </div>

      {FAVORITOS.length === 0 && (
        <div className="todo-section">
          <div className="opt-empty">Todavía no hay lugares.</div>
        </div>
      )}
      {FAVORITOS.map((group) => (
        <div className="todo-section" key={group.city}>
          <div className="todo-section-title">{group.city}</div>
          <OptionItems items={group.items} />
        </div>
      ))}
    </div>
  )
}

function Modal({ activity, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const tl = timeLine(activity)
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Cerrar" onClick={onClose}>✕</button>
        <div className="modal-title">{activity.name}</div>
        {activity.extra && <span className="modal-extra">Actividad extra · opcional</span>}
        {activity.operator && <div className="modal-operator">{activity.operator}</div>}
        {tl && <div className="modal-time">{tl}</div>}
        {activity.description && (
          <div className="modal-section">
            <div className="modal-section-label">Detalle</div>
            <div className="modal-body-text">{activity.description}</div>
          </div>
        )}
        {activity.mapLink && (
          <div className="modal-section">
            <div className="modal-section-label">Cómo llegar</div>
            <a className="modal-reserva" href={activity.mapLink} target="_blank" rel="noopener noreferrer">
              Abrir en Google Maps
            </a>
          </div>
        )}
        {activity.link && (
          <div className="modal-section">
            <div className="modal-section-label">Reserva</div>
            <a className="modal-reserva" href={activity.link} target="_blank" rel="noopener noreferrer">
              Reserva
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('itinerary')

  return (
    <div className="app">
      <div className="hero" style={{ '--hero-img': `url(${heroImg})` }}>
        <div className="hero-eyebrow">Luna de Miel</div>
        <div className="hero-h1">Nueva Zelanda</div>
        <div className="hero-sub">Sudáfrica · Maldivas · Nueva Zelanda · Australia</div>
        <div className="hero-dates">24 de Noviembre – 27 de Diciembre, 2026</div>
        <div className="hero-hotels">
          Southern Sun The Cullinan · Ciudad del Cabo (25–29 Nov)
          <br />
          andBeyond Ngala Tented Camp · Safari (29 Nov–2 Dic)
          <br />
          City Lodge OR Tambo · Johannesburgo (2–3 Dic)
          <br />
          Alila Kothaifaru · Maldivas (4–9 Dic)
          <br />
          InterContinental · Auckland (10–12 Dic)
          <br />
          Black Swan Lakeside · Rotorua (12–15 Dic)
          <br />
          Sofitel Queenstown · Queenstown (15–21 Dic)
          <br />
          Hotel Beach Club · Whitsundays (21–25 Dic)
          <br />
          Pier One Sydney Harbour · Sídney (25–27 Dic)
        </div>
      </div>

      <div className="tab-bar">
        <button
          className={'tab-btn' + (tab === 'itinerary' ? ' tab-btn--active' : '')}
          onClick={() => setTab('itinerary')}
        >
          Itinerario
        </button>
        <button
          className={'tab-btn' + (tab === 'todo' ? ' tab-btn--active' : '')}
          onClick={() => setTab('todo')}
        >
          To Do List
        </button>
        <button
          className={'tab-btn' + (tab === 'opciones' ? ' tab-btn--active' : '')}
          onClick={() => setTab('opciones')}
        >
          Opciones
        </button>
        <button
          className={'tab-btn' + (tab === 'favoritos' ? ' tab-btn--active' : '')}
          onClick={() => setTab('favoritos')}
        >
          Favoritos
        </button>
      </div>

      {tab === 'itinerary' && (
        <>
          <a className="map-link" href="mapa.html">🗺 Ver mapa de Nueva Zelanda</a>

          <div className="days-list">
            {DAYS.map((day, i) => (
              <DayCard key={i} day={day} onOpen={setSelected} />
            ))}
          </div>

          <div className="footer">
            Toca cualquier actividad para ver el detalle y el enlace de reserva.
            <br />
            Los horarios de traslado y almuerzo son aproximados.
            <br />
            <br />
            El clima mostrado es el <strong>promedio histórico 1991–2020</strong> de la estación
            oficial más cercana (SAWS, WMO, NIWA y BoM), no un pronóstico: los pronósticos reales
            solo llegan a 10–15 días vista. Sirve para empacar, no para decidir el día.
          </div>
        </>
      )}

      {tab === 'todo' && <TodoList />}

      {tab === 'opciones' && <Opciones />}

      {tab === 'favoritos' && <Favoritos />}

      {selected && <Modal activity={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
