import { useState } from 'react'
import './dashboard.css'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import NotificationPanel from './components/NotificationPanel'
import OverviewScreen from './components/screens/OverviewScreen'
import LocationsScreen from './components/screens/LocationsScreen'
import SchedulingScreen from './components/screens/SchedulingScreen'
import BillingScreen from './components/screens/BillingScreen'
import ReportsScreen from './components/screens/ReportsScreen'
import ApprovalsScreen from './components/screens/ApprovalsScreen'
import AddLocationModal from './components/modals/AddLocationModal'
import ScheduleModal from './components/modals/ScheduleModal'

export default function App() {
  const [activeScreen, setActiveScreen] = useState('overview')
  const [notifOpen, setNotifOpen] = useState(false)
  const [addLocationOpen, setAddLocationOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  const showModal = (name) => {
    if (name === 'addLocation') setAddLocationOpen(true)
    if (name === 'schedule') setScheduleOpen(true)
  }

  const handleGlobalSearch = (val) => {
    if (val.length >= 2) setActiveScreen('locations')
  }

  return (
    <>
      <TopBar onNotifToggle={() => setNotifOpen(v => !v)} onGlobalSearch={handleGlobalSearch} />
      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      <div className="layout">
        <Sidebar activeScreen={activeScreen} onNav={setActiveScreen} />
        <main className="main">
          {activeScreen === 'overview' && <OverviewScreen onShowModal={showModal} onNav={setActiveScreen} />}
          {activeScreen === 'locations' && <LocationsScreen onShowAddLocation={() => setAddLocationOpen(true)} />}
          {activeScreen === 'scheduling' && <SchedulingScreen onShowModal={showModal} />}
          {activeScreen === 'billing' && <BillingScreen />}
          {activeScreen === 'reports' && <ReportsScreen />}
          {activeScreen === 'approvals' && <ApprovalsScreen />}
        </main>
      </div>
      <AddLocationModal open={addLocationOpen} onClose={() => setAddLocationOpen(false)} />
      <ScheduleModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
    </>
  )
}
