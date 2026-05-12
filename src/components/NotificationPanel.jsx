import { NOTIFICATIONS } from '../data/dashboardData'

export default function NotificationPanel({ open, onClose }) {
  return (
    <div className={`notif-panel${open ? ' open' : ''}`}>
      <div className="notif-panel-title">
        Notifications
        <span className="notif-panel-close" onClick={onClose}>✕</span>
      </div>
      {NOTIFICATIONS.map((n, i) => (
        <div className="notif-entry" key={i}>
          <div className={`notif-dot2${n.color !== 'blue' ? ' ' + n.color : ''}`} />
          <div>
            <div className="notif-text">{n.text}</div>
            <div className="notif-time">{n.time}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
