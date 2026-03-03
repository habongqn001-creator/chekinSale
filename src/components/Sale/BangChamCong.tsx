import React, { useState } from 'react';
import { User } from '../../types';
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, Coffee } from 'lucide-react';

interface DayCong {
    date: string; // YYYY-MM-DD
    day_of_week: string;
    status: 'Đủ công' | 'Nửa ngày' | 'Nghỉ phép' | 'Vắng' | 'Weekend';
    checkin?: string;
    checkout?: string;
}

function getDaysInMonth(m: number, y: number): DayCong[] {
    const days: DayCong[] = [];
    const daysInMonth = new Date(y, m, 0).getDate();
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(y, m - 1, d);
        const dow = date.getDay();
        const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isWeekend = dow === 0 || dow === 6;

        // Generate demo data
        let status: DayCong['status'] = 'Đủ công';
        let checkin = '08:00';
        let checkout = '17:30';

        if (isWeekend) {
            status = 'Weekend';
            checkin = undefined as any;
            checkout = undefined as any;
        } else if (d === 5 || d === 20) {
            status = 'Nghỉ phép';
            checkin = undefined as any;
            checkout = undefined as any;
        } else if (d === 10) {
            status = 'Nửa ngày';
            checkin = '08:00';
            checkout = '12:00';
        } else if (d === 15) {
            status = 'Vắng';
            checkin = undefined as any;
            checkout = undefined as any;
        }

        // Only show data for past dates
        const today = new Date();
        if (date > today) {
            status = 'Đủ công'; // future - no data
            checkin = undefined as any;
            checkout = undefined as any;
        }

        days.push({
            date: dateStr,
            day_of_week: dayNames[dow],
            status: isWeekend ? 'Weekend' : (date > today ? 'Đủ công' : status),
            checkin: date > today ? undefined : checkin,
            checkout: date > today ? undefined : checkout,
        });
    }
    return days;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    'Đủ công': { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle size={14} /> },
    'Nửa ngày': { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <Clock size={14} /> },
    'Nghỉ phép': { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Coffee size={14} /> },
    'Vắng': { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle size={14} /> },
    'Weekend': { bg: 'bg-gray-50', text: 'text-gray-400', icon: null },
};

export default function BangChamCong({ user, onBack }: { user: User; onBack: () => void }) {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const days = getDaysInMonth(month, year);

    // Summary
    const workDays = days.filter(d => d.status !== 'Weekend');
    const duCong = workDays.filter(d => d.status === 'Đủ công' && d.checkin).length;
    const nuaNgay = workDays.filter(d => d.status === 'Nửa ngày').length;
    const nghiPhep = workDays.filter(d => d.status === 'Nghỉ phép').length;
    const vang = workDays.filter(d => d.status === 'Vắng').length;

    const handleMonthNav = (dir: number) => {
        let m = month + dir;
        let y = year;
        if (m > 12) { m = 1; y++; }
        if (m < 1) { m = 12; y--; }
        setMonth(m);
        setYear(y);
    };

    return (
        <div className="space-y-4 pb-20">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-800 flex-1">Bảng Chấm Công</h2>
            </div>

            {/* Month/Year Filter */}
            <div className="flex items-center justify-center gap-4 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                <button onClick={() => handleMonthNav(-1)} className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronLeft size={18} className="text-gray-500" />
                </button>
                <span className="text-sm font-semibold text-gray-800 min-w-[120px] text-center">
                    Tháng {month}/{year}
                </span>
                <button onClick={() => handleMonthNav(1)} className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronRight size={18} className="text-gray-500" />
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-4 gap-2">
                <div className="bg-green-50 p-3 rounded-xl text-center border border-green-100">
                    <p className="text-lg font-bold text-green-700">{duCong}</p>
                    <p className="text-[10px] text-green-600 font-medium">Đủ công</p>
                </div>
                <div className="bg-yellow-50 p-3 rounded-xl text-center border border-yellow-100">
                    <p className="text-lg font-bold text-yellow-700">{nuaNgay}</p>
                    <p className="text-[10px] text-yellow-600 font-medium">Nửa ngày</p>
                </div>
                <div className="bg-blue-50 p-3 rounded-xl text-center border border-blue-100">
                    <p className="text-lg font-bold text-blue-700">{nghiPhep}</p>
                    <p className="text-[10px] text-blue-600 font-medium">Nghỉ phép</p>
                </div>
                <div className="bg-red-50 p-3 rounded-xl text-center border border-red-100">
                    <p className="text-lg font-bold text-red-700">{vang}</p>
                    <p className="text-[10px] text-red-600 font-medium">Vắng</p>
                </div>
            </div>

            {/* Daily Details */}
            <div className="space-y-2">
                {days.map(day => {
                    const style = STATUS_STYLES[day.status];
                    const isWeekend = day.status === 'Weekend';
                    const dateNum = parseInt(day.date.split('-')[2]);

                    return (
                        <div
                            key={day.date}
                            className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${isWeekend ? 'bg-gray-50 border-gray-100 opacity-50' : 'bg-white border-gray-100'
                                }`}
                        >
                            {/* Date */}
                            <div className="w-12 text-center flex-shrink-0">
                                <p className={`text-lg font-bold ${isWeekend ? 'text-gray-400' : 'text-gray-800'}`}>{dateNum}</p>
                                <p className={`text-[10px] font-medium ${isWeekend ? 'text-gray-400' : 'text-gray-500'}`}>{day.day_of_week}</p>
                            </div>

                            {/* Divider */}
                            <div className={`w-px h-10 ${isWeekend ? 'bg-gray-200' : 'bg-gray-200'}`} />

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                {isWeekend ? (
                                    <p className="text-xs text-gray-400 italic">Cuối tuần</p>
                                ) : day.checkin ? (
                                    <div className="flex items-center gap-3 text-xs text-gray-600">
                                        <span>Vào: <strong className="text-gray-800">{day.checkin}</strong></span>
                                        <span>Ra: <strong className="text-gray-800">{day.checkout || '--:--'}</strong></span>
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-400">---</p>
                                )}
                            </div>

                            {/* Status Badge */}
                            {!isWeekend && (
                                <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${style.bg} ${style.text}`}>
                                    {style.icon}
                                    {day.status}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
