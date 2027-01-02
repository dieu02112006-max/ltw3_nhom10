import { useEffect, useMemo, useState } from 'react';
import { taskApi } from '../api/taskApi';
import { getApiData } from '../constants/studySpaces';

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function CalendarPanel({ session, onOpenAuth }) {
  const today = useMemo(() => new Date(), []);
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [calendarView, setCalendarView] = useState('week');
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [tasks, setTasks] = useState([]);
  const [newEvent, setNewEvent] = useState('');
  const [newTime, setNewTime] = useState('12:00');
  const [loading, setLoading] = useState(Boolean(session));
  const [error, setError] = useState('');
  const weekDays = useMemo(() => {
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7) + weekOffset * 7);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);
      return date;
    });
  }, [today, weekOffset]);
  const monthDays = useMemo(() => {
    const monthStart = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const firstVisibleDate = new Date(monthStart);
    firstVisibleDate.setDate(1 - ((monthStart.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(firstVisibleDate);
      date.setDate(firstVisibleDate.getDate() + index);
      return date;
    });
  }, [today, monthOffset]);

  async function loadTasks() {
    if (!session) { setTasks([]); setLoading(false); return; }
    setLoading(true);
    try {
      const response = await taskApi.list();
      setTasks(getApiData(response));
      setError('');
    } catch {
      setError('Không tải được lịch công việc. Kiểm tra productivity-service.');
    } finally { setLoading(false); }
  }

  useEffect(() => { loadTasks(); }, [session]);

  const dayEvents = tasks.filter((task) => task.dueDate?.slice(0, 10) === selectedDate).sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));

  async function addEvent(event) {
    event.preventDefault();
    const title = newEvent.trim();
    if (!title) return;
    if (!session) { onOpenAuth('login'); return; }
    try {
      await taskApi.create({ title, dueDate: `${selectedDate}T${newTime}:00` });
      setNewEvent('');
      await loadTasks();
    } catch { setError('Không thêm được công việc vào lịch.'); }
  }

  async function toggleTask(task) {
    try {
      await taskApi.update(task.id, { title: task.title, description: task.description, dueDate: task.dueDate, status: task.status === 'DONE' ? 'TODO' : 'DONE' });
      await loadTasks();
    } catch { setError('Không cập nhật được trạng thái công việc.'); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Xóa công việc "${task.title}" khỏi lịch?`)) return;
    try { await taskApi.remove(task.id); await loadTasks(); }
    catch { setError('Không xóa được công việc.'); }
  }

  function shiftPeriod(offset) {
    if (calendarView === 'month') {
      const selected = new Date(`${selectedDate}T12:00:00`);
      const nextMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset + offset, 1);
      const day = Math.min(selected.getDate(), new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate());
      const nextDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), day);
      setMonthOffset((value) => value + offset);
      setWeekOffset(getWeekOffset(nextDate));
      setSelectedDate(formatDate(nextDate));
      return;
    }
    const nextOffset = weekOffset + offset;
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() - ((today.getDay() + 6) % 7) + nextOffset * 7);
    setWeekOffset((value) => value + offset);
    setMonthOffset(getMonthOffset(nextDate));
    setSelectedDate(formatDate(nextDate));
  }

  function selectCalendarDate(date) {
    setSelectedDate(formatDate(date));
    setWeekOffset(getWeekOffset(date));
    setMonthOffset(getMonthOffset(date));
  }

  function changeCalendarView(view) {
    const selected = new Date(`${selectedDate}T12:00:00`);
    setCalendarView(view);
    setWeekOffset(getWeekOffset(selected));
    setMonthOffset(getMonthOffset(selected));
  }

  function startOfWeek(date) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start;
  }

  function getWeekOffset(date) {
    return Math.round((startOfWeek(date).getTime() - startOfWeek(today).getTime()) / (7 * 24 * 60 * 60 * 1000));
  }

  function getMonthOffset(date) {
    return (date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth();
  }

  const monthFormatter = new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric' });
  const sameWeekMonth = weekDays[0].getMonth() === weekDays[6].getMonth()
    && weekDays[0].getFullYear() === weekDays[6].getFullYear();
  const sameWeekYear = weekDays[0].getFullYear() === weekDays[6].getFullYear();
  const shortDateFormatter = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'short' });
  const weekLabel = sameWeekMonth
    ? `${weekDays[0].getDate()}–${weekDays[6].getDate()} ${monthFormatter.format(weekDays[0])}`
    : sameWeekYear
      ? `${shortDateFormatter.format(weekDays[0])} – ${shortDateFormatter.format(weekDays[6])}, ${weekDays[6].getFullYear()}`
      : `${shortDateFormatter.format(weekDays[0])}, ${weekDays[0].getFullYear()} – ${shortDateFormatter.format(weekDays[6])}, ${weekDays[6].getFullYear()}`;
  const periodLabel = calendarView === 'month' ? monthFormatter.format(monthDays[15]) : weekLabel;
  const weekdayLabels = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2024, 0, 1 + index);
    return new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(date);
  });

  return (
    <div className="calendar-panel-content">
      <div className="calendar-month-row">
        <div><span className="calendar-eyebrow">{calendarView === 'week' ? 'Lịch tuần' : 'Lịch tháng'}</span><strong>{periodLabel}</strong></div>
        <div className="calendar-month-actions">
          <div className="calendar-view-toggle" aria-label="Chế độ xem lịch">
            <button className={calendarView === 'week' ? 'calendar-view-active' : ''} onClick={() => changeCalendarView('week')}>Tuần</button>
            <button className={calendarView === 'month' ? 'calendar-view-active' : ''} onClick={() => changeCalendarView('month')}>Tháng</button>
          </div>
          <div className="calendar-nav"><button onClick={() => shiftPeriod(-1)} aria-label={calendarView === 'week' ? 'Tuần trước' : 'Tháng trước'}>‹</button><button onClick={() => { setWeekOffset(0); setMonthOffset(0); setSelectedDate(formatDate(today)); }}>Hôm nay</button><button onClick={() => shiftPeriod(1)} aria-label={calendarView === 'week' ? 'Tuần sau' : 'Tháng sau'}>›</button><button onClick={loadTasks} aria-label="Làm mới lịch" title="Làm mới lịch" disabled={loading}>↻</button></div>
        </div>
      </div>

      {calendarView === 'week' ? (
        <div className="calendar-week-strip">
          {weekDays.map((date) => {
            const dateKey = formatDate(date);
            const hasEvents = tasks.some((task) => task.dueDate?.slice(0, 10) === dateKey);
            return <button key={dateKey} className={`calendar-day ${selectedDate === dateKey ? 'calendar-day-active' : ''}`} onClick={() => selectCalendarDate(date)}>
              <span>{new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(date)}</span><strong>{date.getDate()}</strong>{hasEvents && <i />}
            </button>;
          })}
        </div>
      ) : (
        <div className="calendar-month-grid">
          {weekdayLabels.map((label, index) => <span className="calendar-month-weekday" key={`${label}-${index}`}>{label}</span>)}
          {monthDays.map((date) => {
            const dateKey = formatDate(date);
            const hasEvents = tasks.some((task) => task.dueDate?.slice(0, 10) === dateKey);
            return <button key={dateKey} className={`calendar-day calendar-month-day ${date.getMonth() !== monthDays[15].getMonth() ? 'calendar-day-outside' : ''} ${selectedDate === dateKey ? 'calendar-day-active' : ''} ${dateKey === formatDate(today) ? 'calendar-day-today' : ''}`} onClick={() => selectCalendarDate(date)} aria-label={new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)}>
              <strong>{date.getDate()}</strong>{hasEvents && <i />}
            </button>;
          })}
        </div>
      )}

      <div className="calendar-agenda-heading"><strong>{selectedDate === formatDate(today) ? 'Hôm nay' : new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${selectedDate}T12:00:00`))}</strong><span>{dayEvents.filter((task) => task.status !== 'DONE').length} còn lại · {dayEvents.length} việc</span></div>
      {error && <div className="calendar-empty" role="alert">{error}</div>}
      <div className="calendar-event-list">
        {loading && <div className="calendar-empty">Đang tải lịch…</div>}
        {dayEvents.map((task) => <div className={`calendar-event ${task.status === 'DONE' ? 'calendar-event-done' : ''}`} key={task.id}>
          <span className="calendar-event-mark blue" />
          <time>{task.dueDate?.slice(11, 16) || '—'}</time>
          <button onClick={() => toggleTask(task)} aria-label={task.status === 'DONE' ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn tất'}>{task.status === 'DONE' ? '✓' : ''}</button>
          <strong>{task.title}</strong>
          <button className="calendar-delete" onClick={() => deleteTask(task)} aria-label="Xóa công việc">×</button>
        </div>)}
        {!loading && dayEvents.length === 0 && <div className="calendar-empty"><span className="calendar-empty-icon">✦</span><strong>Khoảng trống cho một ngày nhẹ tênh</strong><small>Thêm công việc đầu tiên để bắt đầu kế hoạch.</small></div>}
      </div>

      <form className="calendar-add-form" onSubmit={addEvent}><input value={newEvent} onChange={(event) => setNewEvent(event.target.value)} placeholder="Tên công việc…" aria-label="Tên công việc" /><input type="time" value={newTime} onChange={(event) => setNewTime(event.target.value)} aria-label="Giờ bắt đầu" /><button type="submit" disabled={!newEvent.trim()}>＋</button></form>
      {!session && <p className="calendar-note">Đăng nhập để lưu lịch công việc vào tài khoản.</p>}
      {session && <p className="calendar-note">Công việc trên lịch đồng bộ với Tasks và được lưu trong MySQL.</p>}
    </div>
  );
}
