import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, Coffee } from 'lucide-react';
import { useI18n } from '../../i18nContext';

type AttendanceStatus = 'FULL_DAY' | 'HALF_DAY' | 'LEAVE' | 'ABSENT' | 'WEEKEND';

interface DayCong {
  date: string;
  dayOfWeek: string;
  status: AttendanceStatus;
  checkin?: string;
  checkout?: string;
}

function getDaysInMonth(month: number, year: number): DayCong[] {
  const days: DayCong[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();

  for (let d = 1; d <= daysInMonth; d += 1) {
    const date = new Date(year, month - 1, d);
    const dow = date.getDay();
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isWeekend = dow === 0 || dow === 6;

    let status: AttendanceStatus = 'FULL_DAY';
    let checkin = '08:00';
    let checkout = '17:30';

    if (isWeekend) {
      status = 'WEEKEND';
      checkin = undefined as unknown as string;
      checkout = undefined as unknown as string;
    } else if (d === 5 || d === 20) {
      status = 'LEAVE';
      checkin = undefined as unknown as string;
      checkout = undefined as unknown as string;
    } else if (d === 10) {
      status = 'HALF_DAY';
      checkout = '12:00';
    } else if (d === 15) {
      status = 'ABSENT';
      checkin = undefined as unknown as string;
      checkout = undefined as unknown as string;
    }

    if (date > now) {
      status = isWeekend ? 'WEEKEND' : 'FULL_DAY';
      checkin = undefined as unknown as string;
      checkout = undefined as unknown as string;
    }

    days.push({
      date: dateStr,
      dayOfWeek: dayNames[dow],
      status,
      checkin: date > now ? undefined : checkin,
      checkout: date > now ? undefined : checkout,
    });
  }

  return days;
}

const STATUS_STYLES: Record<AttendanceStatus, { bg: string; text: string; icon: React.ReactNode | null }> = {
  FULL_DAY: { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle size={14} /> },
  HALF_DAY: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <Clock size={14} /> },
  LEAVE: { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Coffee size={14} /> },
  ABSENT: { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle size={14} /> },
  WEEKEND: { bg: 'bg-gray-50', text: 'text-gray-400', icon: null },
};

function statusLabel(status: AttendanceStatus, t: (key: string, fallback?: string) => string): string {
  if (status === 'FULL_DAY') return t('chamcong.fullDay');
  if (status === 'HALF_DAY') return t('chamcong.halfDay');
  if (status === 'LEAVE') return t('chamcong.leave');
  if (status === 'ABSENT') return t('chamcong.absent');
  return t('chamcong.weekend');
}

export default function BangChamCong({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const days = useMemo(() => getDaysInMonth(month, year), [month, year]);
  const workDays = days.filter((d) => d.status !== 'WEEKEND');

  const fullDay = workDays.filter((d) => d.status === 'FULL_DAY' && d.checkin).length;
  const halfDay = workDays.filter((d) => d.status === 'HALF_DAY').length;
  const leave = workDays.filter((d) => d.status === 'LEAVE').length;
  const absent = workDays.filter((d) => d.status === 'ABSENT').length;

  const handleMonthNav = (dir: number) => {
    let m = month + dir;
    let y = year;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    setMonth(m);
    setYear(y);
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('chamcong.title')}</h2>
      </div>

      <div className="flex items-center justify-center gap-4 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
        <button onClick={() => handleMonthNav(-1)} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={18} className="text-gray-500" />
        </button>
        <span className="text-sm font-semibold text-gray-800 min-w-[120px] text-center">
          {t('common.month')} {month}/{year}
        </span>
        <button onClick={() => handleMonthNav(1)} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronRight size={18} className="text-gray-500" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div className="bg-green-50 p-3 rounded-xl text-center border border-green-100">
          <p className="text-lg font-bold text-green-700">{fullDay}</p>
          <p className="text-[10px] text-green-600 font-medium">{t('chamcong.fullDay')}</p>
        </div>
        <div className="bg-yellow-50 p-3 rounded-xl text-center border border-yellow-100">
          <p className="text-lg font-bold text-yellow-700">{halfDay}</p>
          <p className="text-[10px] text-yellow-600 font-medium">{t('chamcong.halfDay')}</p>
        </div>
        <div className="bg-blue-50 p-3 rounded-xl text-center border border-blue-100">
          <p className="text-lg font-bold text-blue-700">{leave}</p>
          <p className="text-[10px] text-blue-600 font-medium">{t('chamcong.leave')}</p>
        </div>
        <div className="bg-red-50 p-3 rounded-xl text-center border border-red-100">
          <p className="text-lg font-bold text-red-700">{absent}</p>
          <p className="text-[10px] text-red-600 font-medium">{t('chamcong.absent')}</p>
        </div>
      </div>

      <div className="space-y-2">
        {days.map((day) => {
          const style = STATUS_STYLES[day.status];
          const isWeekend = day.status === 'WEEKEND';
          const dateNum = Number(day.date.split('-')[2]);

          return (
            <div
              key={day.date}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${isWeekend ? 'bg-gray-50 border-gray-100 opacity-50' : 'bg-white border-gray-100'}`}
            >
              <div className="w-12 text-center flex-shrink-0">
                <p className={`text-lg font-bold ${isWeekend ? 'text-gray-400' : 'text-gray-800'}`}>{dateNum}</p>
                <p className={`text-[10px] font-medium ${isWeekend ? 'text-gray-400' : 'text-gray-500'}`}>{day.dayOfWeek}</p>
              </div>

              <div className="w-px h-10 bg-gray-200" />

              <div className="flex-1 min-w-0">
                {isWeekend ? (
                  <p className="text-xs text-gray-400 italic">{t('chamcong.weekend')}</p>
                ) : day.checkin ? (
                  <div className="flex items-center gap-3 text-xs text-gray-600">
                    <span>{t('chamcong.checkin')}: <strong className="text-gray-800">{day.checkin}</strong></span>
                    <span>{t('chamcong.checkout')}: <strong className="text-gray-800">{day.checkout || '--:--'}</strong></span>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">---</p>
                )}
              </div>

              {!isWeekend && (
                <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${style.bg} ${style.text}`}>
                  {style.icon}
                  {statusLabel(day.status, t)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
