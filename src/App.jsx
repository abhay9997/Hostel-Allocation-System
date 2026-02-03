import { useState, useEffect, useCallback } from 'react'
import { getRooms, setRooms, allocateRoom } from './store'
import styles from './App.module.css'


function App() {
  const [rooms, setRoomsState] = useState([])
  const [activeTab, setActiveTab] = useState('add')
  const [output, setOutput] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadRooms = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getRooms()
      setRoomsState(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  const addRoomAndRefresh = async (room) => {
    setLoading(true)
    try {
      await setRooms(room)
      await loadRooms()
      setOutput({ type: 'success', text: `Room ${room.roomNo} added.` })
    } catch (e) {
      setOutput({ type: 'error', text: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>Smart Hostel Room Allocation</h1>
        <nav className={styles.nav}>
          <button
            className={activeTab === 'add' ? styles.navActive : ''}
            onClick={() => setActiveTab('add')}
          >
            Add Room
          </button>
          <button
            className={activeTab === 'list' ? styles.navActive : ''}
            onClick={() => setActiveTab('list')}
          >
            Room Listing
          </button>
          <button
            className={activeTab === 'allocate' ? styles.navActive : ''}
            onClick={() => setActiveTab('allocate')}
          >
            Search & Allocate
          </button>
        </nav>
      </header>

      <main className={styles.main}>
        {activeTab === 'add' && (
          <AddRoomForm
            onAdd={addRoomAndRefresh}
            existingRoomNos={rooms.map((r) => r.roomNo)}
            loading={loading}
          />
        )}
        {activeTab === 'list' && (
          <RoomListing rooms={rooms} onRefresh={loadRooms} />
        )}
        {activeTab === 'allocate' && (
          <SearchAndAllocate
            rooms={rooms}
            onAllocateResult={(result) => setOutput(result)}
          />
        )}
      </main>

      {output && (
        <OutputPanel
          output={output}
          onClose={() => setOutput(null)}
        />
      )}
    </div>
  )
}


function AddRoomForm({ onAdd, existingRoomNos, loading }) {
  const [roomNo, setRoomNo] = useState('')
  const [capacity, setCapacity] = useState('')
  const [hasAC, setHasAC] = useState(false)
  const [hasAttachedWashroom, setHasAttachedWashroom] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const cap = parseInt(capacity, 10)
    if (!roomNo.trim()) {
      setError('Room number is required.')
      return
    }
    if (existingRoomNos.includes(roomNo.trim())) {
      setError('Room number already exists.')
      return
    }
    if (Number.isNaN(cap) || cap < 1 || cap > 99) {
      setError('Capacity must be a number between 1 and 99.')
      return
    }
    await onAdd({
      roomNo: roomNo.trim(),
      capacity: cap,
      hasAC: !!hasAC,
      hasAttachedWashroom: !!hasAttachedWashroom,
    })
    setRoomNo('')
    setCapacity('')
    setHasAC(false)
    setHasAttachedWashroom(false)
  }

  return (
    <section className={styles.section}>
      <h2>Add Room</h2>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          Room number
          <input
            type="text"
            value={roomNo}
            onChange={(e) => setRoomNo(e.target.value)}
            placeholder="e.g. 101"
          />
        </label>
        <label>
          Capacity (max students)
          <input
            type="number"
            min={1}
            max={99}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="e.g. 2"
          />
        </label>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={hasAC}
            onChange={(e) => setHasAC(e.target.checked)}
          />
          Has AC
        </label>
        <label className={styles.checkLabel}>
          <input
            type="checkbox"
            checked={hasAttachedWashroom}
            onChange={(e) => setHasAttachedWashroom(e.target.checked)}
          />
          Has attached washroom
        </label>
        {error && <p className={styles.error}>{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Room'}</button>
      </form>
    </section>
  )
}

function RoomListing({ rooms, onRefresh }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2>All Rooms</h2>
        <button type="button" onClick={onRefresh} className={styles.secondaryBtn}>
          Refresh
        </button>
      </div>
      {rooms.length === 0 ? (
        <p className={styles.empty}>No rooms added yet. Add a room first.</p>
      ) : (
        <div className={styles.roomGrid}>
          {rooms.map((r) => (
            <div key={r.roomNo} className={styles.roomCard}>
              <span className={styles.roomNo}>Room {r.roomNo}</span>
              <span>Capacity: {r.capacity}</span>
              <span>{r.hasAC ? 'AC ✓' : 'No AC'}</span>
              <span>{r.hasAttachedWashroom ? 'Washroom ✓' : 'Shared'}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function SearchAndAllocate({ rooms, onAllocateResult }) {
  const [minCapacity, setMinCapacity] = useState('')
  const [acRequired, setAcRequired] = useState('')
  const [washroomRequired, setWashroomRequired] = useState('')
  const [studentCount, setStudentCount] = useState('')
  const [searchResults, setSearchResults] = useState(null)

  const acBool = acRequired === 'yes'
  const washroomBool = washroomRequired === 'yes'

  const runSearch = () => {
    const min = minCapacity === '' ? 0 : parseInt(minCapacity, 10)
    if (Number.isNaN(min) || min < 0) {
      setSearchResults([])
      return
    }
    let list = rooms.filter((r) => r.capacity >= min)
    if (acRequired === 'yes') list = list.filter((r) => r.hasAC)
    if (acRequired === 'no') list = list.filter((r) => !r.hasAC)
    if (washroomRequired === 'yes') list = list.filter((r) => r.hasAttachedWashroom)
    if (washroomRequired === 'no') list = list.filter((r) => !r.hasAttachedWashroom)
    setSearchResults(list.sort((a, b) => a.capacity - b.capacity))
  }

  const runAllocate = () => {
    const students = parseInt(studentCount, 10)
    if (Number.isNaN(students) || students < 1) {
      onAllocateResult({ type: 'error', text: 'Enter a valid number of students (≥ 1).' })
      return
    }
    if (acRequired === '' || washroomRequired === '') {
      onAllocateResult({ type: 'error', text: 'Select Yes or No for AC and Attached washroom to allocate.' })
      return
    }
    const result = allocateRoom(rooms, students, acBool, washroomBool)
    if (result.room) {
      onAllocateResult({ type: 'success', text: result.message, room: result.room })
    } else {
      onAllocateResult({ type: 'error', text: result.message })
    }
  }

  return (
    <section className={styles.section}>
      <h2>Search & Allocate</h2>

      <div className={styles.searchForm}>
        <h3>Search rooms</h3>
        <div className={styles.filters}>
          <label>
            Min capacity
            <input
              type="number"
              min={0}
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              placeholder="Any"
            />
          </label>
          <label>
            AC required
            <select
              value={acRequired}
              onChange={(e) => setAcRequired(e.target.value)}
            >
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <label>
            Attached washroom required
            <select
              value={washroomRequired}
              onChange={(e) => setWashroomRequired(e.target.value)}
            >
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
        </div>
        <button type="button" onClick={runSearch} className={styles.primaryBtn}>
          Search
        </button>
      </div>

      {searchResults !== null && (
        <div className={styles.searchResults}>
          <h3>Matching rooms</h3>
          {searchResults.length === 0 ? (
            <p className={styles.empty}>No rooms match the filters.</p>
          ) : (
            <div className={styles.roomGrid}>
              {searchResults.map((r) => (
                <div key={r.roomNo} className={styles.roomCard}>
                  <span className={styles.roomNo}>Room {r.roomNo}</span>
                  <span>Capacity: {r.capacity}</span>
                  <span>{r.hasAC ? 'AC ✓' : 'No AC'}</span>
                  <span>{r.hasAttachedWashroom ? 'Washroom ✓' : 'Shared'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className={styles.allocateForm}>
        <h3>Allocate room</h3>
        <p className={styles.hint}>
          Allocates the smallest room that fits: number of students, AC = {acRequired || "any"}, Washroom = {washroomRequired || "any"}.
        </p>
        <div className={styles.allocateRow}>
          <label>
            Number of students
            <input
              type="number"
              min={1}
              value={studentCount}
              onChange={(e) => setStudentCount(e.target.value)}
              placeholder="e.g. 2"
            />
          </label>
          <label className={styles.checkLabel}>
            Needs AC
            <select
              value={acRequired}
              onChange={(e) => setAcRequired(e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <label className={styles.checkLabel}>
            Needs attached washroom
            <select
              value={washroomRequired}
              onChange={(e) => setWashroomRequired(e.target.value)}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <button type="button" onClick={runAllocate} className={styles.primaryBtn}>
            Allocate Room
          </button>
        </div>
      </div>
    </section>
  )
}

function OutputPanel({ output, onClose }) {
  if (!output) return null
  const isError = output.type === 'error'
  return (
    <div className={`${styles.outputPanel} ${isError ? styles.outputError : styles.outputSuccess}`}>
      <p>{output.text}</p>
      {output.room && (
        <div className={styles.outputRoom}>
          Room {output.room.roomNo} · Capacity {output.room.capacity}
          {output.room.hasAC && ' · AC'} {output.room.hasAttachedWashroom && '· Washroom'}
        </div>
      )}
      <button type="button" onClick={onClose} className={styles.closeBtn}>
        Close
      </button>
    </div>
  )
}

export default App
