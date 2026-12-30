import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';
import {parseMinCapacity} from './roomFilter.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacityInput, setMinCapacityInput] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const parsedCapacity = parseMinCapacity(minCapacityInput);
  const capacityError = parsedCapacity.valid ? '' : parsedCapacity.error;

  useEffect(() => {
    if (!parsedCapacity.valid) {
      setLoading(false);
      setError('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (parsedCapacity.value !== null) {
      params.set('minCapacity', String(parsedCapacity.value));
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không tải được danh sách phòng');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, parsedCapacity.valid, parsedCapacity.value]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className={`capacity-filter${capacityError ? ' invalid' : ''}`}>
          <span>Số người:</span>
          <input
            type="text"
            inputMode="numeric"
            value={minCapacityInput}
            onChange={(event) => setMinCapacityInput(event.target.value)}
            placeholder="Tất cả"
            aria-label="Lọc theo số người dự họp"
            aria-invalid={capacityError ? 'true' : undefined}
            className="capacity-input"
          />
        </label>
      </div>

      {capacityError && (
        <p className="feedback error filter-feedback" role="alert">
          {capacityError}
        </p>
      )}
      {error && (
        <p className="feedback error filter-feedback" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : rooms.length === 0 ? (
        <p className="muted-text">
          {parsedCapacity.value !== null
            ? `Không có phòng họp nào chứa được từ ${parsedCapacity.value} người.`
            : 'Không có phòng họp nào.'}
        </p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
