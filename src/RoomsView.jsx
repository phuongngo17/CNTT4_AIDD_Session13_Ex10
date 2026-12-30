import {useEffect, useRef, useState} from 'react';
import DateField from './DateField.jsx';
import {parseMinCapacity} from './roomFilter.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacityInput, setMinCapacityInput] = useState('');
  const [debouncedCapacityInput, setDebouncedCapacityInput] = useState('');
  const [rooms, setRooms] = useState([]);
  const [appliedMinCapacity, setAppliedMinCapacity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const parsedCapacity = parseMinCapacity(minCapacityInput);
  const capacityError = parsedCapacity.valid ? '' : parsedCapacity.error;
  const debouncedParsedCapacity = parseMinCapacity(debouncedCapacityInput);
  const effectiveMinCapacity = debouncedParsedCapacity.valid
    ? debouncedParsedCapacity.value
    : null;
  const capacityErrorId = 'capacity-filter-error';

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedCapacityInput(minCapacityInput);
    }, 250);
    return () => clearTimeout(timerId);
  }, [minCapacityInput]);

  useEffect(() => {
    const controller = new AbortController();
    if (!hasLoadedRef.current) {
      setLoading(true);
    }
    setError('');

    const params = new URLSearchParams({date});
    if (effectiveMinCapacity !== null) {
      params.set('minCapacity', String(effectiveMinCapacity));
    }

    fetch(`/api/rooms?${params.toString()}`, {signal: controller.signal})
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không tải được danh sách phòng');
        }
        if (!Array.isArray(data)) {
          throw new Error('Dữ liệu danh sách phòng không hợp lệ');
        }
        return data;
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setRooms(data);
          setAppliedMinCapacity(effectiveMinCapacity);
          hasLoadedRef.current = true;
        }
      })
      .catch((err) => {
        if (controller.signal.aborted || err.name === 'AbortError') {
          return;
        }
        setError(err.message || 'Không tải được danh sách phòng');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [date, effectiveMinCapacity]);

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
            aria-describedby={capacityError ? capacityErrorId : undefined}
            className="capacity-input"
          />
        </label>
      </div>

      {capacityError && (
        <p id={capacityErrorId} className="feedback error filter-feedback" role="alert">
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
      ) : error ? null : rooms.length === 0 ? (
        !capacityError && (
          <p className="muted-text">
            {appliedMinCapacity !== null
              ? `Không có phòng họp nào chứa được từ ${appliedMinCapacity} người.`
              : 'Không có phòng họp nào.'}
          </p>
        )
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
