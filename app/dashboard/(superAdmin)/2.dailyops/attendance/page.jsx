"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ClipboardList,
  Search,
  RefreshCw,
  AlertCircle,
  GraduationCap,
  Layers,
  CalendarRange,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// HELPERS
// ============================================================

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => getLocalDate().slice(0, 7);

const getId = (item) =>
  String(item?.id || item?._id || item?.data?.id || item?.data?._id || "");

const getBatchName = (batch) =>
  batch?.data?.batchName || batch?.data?.name || "Unnamed batch";

const getClassName = (batch) =>
  batch?.data?.className || "Unassigned class";

const getStudentName = (record, student) =>
  record?.studentName ||
  student?.data?.studentNameEn ||
  student?.data?.studentNameBn ||
  student?.data?.name ||
  "Unnamed student";

const getStudentCode = (record, student) =>
  record?.studentCode ||
  student?.data?.serialNumber ||
  student?.data?.studentCode ||
  student?.data?.studentId ||
  "—";

const STATUS_CONFIG = {
  present: {
    label: "Present",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  absent: {
    label: "Absent",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
  late: {
    label: "Late",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  excused: {
    label: "Excused",
    color: "bg-brand-primary/10 text-brand-primary border-brand-primary/25",
    icon: ClipboardList,
  },
};

const REPORT_TYPES = [
  { value: "daily", label: "Daily", icon: CalendarDays },
  { value: "monthly", label: "Monthly", icon: CalendarRange },
  { value: "class", label: "Class-wise", icon: GraduationCap },
  { value: "batch", label: "Batch-wise", icon: Layers },
];

// ============================================================
// ATTENDANCE CALCULATIONS
// ============================================================

const getAttendanceStats = (records) => {
  const total = records.length;

  const present = records.filter(
    (record) => record.status === "present",
  ).length;

  const absent = records.filter(
    (record) => record.status === "absent",
  ).length;

  const late = records.filter(
    (record) => record.status === "late",
  ).length;

  const excused = records.filter(
    (record) => record.status === "excused",
  ).length;

  return {
    total,
    present,
    absent,
    late,
    excused,
    attendanceRate:
      total > 0
        ? Math.round(((present + late) / total) * 100)
        : 0,
  };
};

const groupAttendance = (records, key) => {
  const groups = new Map();

  records.forEach((record) => {
    const groupKey = String(record[key] || "Unknown");

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        key: groupKey,
        name: groupKey,
        records: [],
        dates: new Set(),
        students: new Set(),
      });
    }

    const group = groups.get(groupKey);

    group.records.push(record);
    group.dates.add(record.date);
    group.students.add(record.studentId);
  });

  return Array.from(groups.values()).map((group) => ({
    ...group,
    ...getAttendanceStats(group.records),
    sessions: group.dates.size,
    studentsCount: group.students.size,
  }));
};

// ============================================================
// COMPONENT
// ============================================================

const Attendance = () => {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getLocalDate);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [search, setSearch] = useState("");

  // ----------------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------------

  const {
    assets: batches = [],
    loading,
    error,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 1000 },
  });

  const {
    assets: students = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 1000 },
  });

  // ----------------------------------------------------------
  // REFRESH
  // ----------------------------------------------------------

  const handleRefresh = () => {
    refreshBatches();
    refreshStudents();
  };

  // ----------------------------------------------------------
  // STUDENT LOOKUP
  // ----------------------------------------------------------

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  // ----------------------------------------------------------
  // ALL ATTENDANCE RECORDS
  // ----------------------------------------------------------

  const allAttendanceRecords = useMemo(() => {
    const records = [];

    batches.forEach((batch) => {
      const batchId = getId(batch);
      const attendanceDays = batch?.data?.attendance || [];

      attendanceDays.forEach((day) => {
        if (!day?.date || !day?.records) return;

        Object.entries(day.records).forEach(([studentId, record]) => {
          const student = studentById.get(String(studentId));

          records.push({
            studentId: String(studentId),
            student,
            studentName: getStudentName(record, student),
            studentCode: getStudentCode(record, student),
            status: String(record?.status || "").toLowerCase(),
            batchId,
            batchName: getBatchName(batch),
            className: getClassName(batch),
            date: day.date,
            updatedAt: day.updatedAt || "",
          });
        });
      });
    });

    return records;
  }, [batches, studentById]);

  // ----------------------------------------------------------
  // DATE / REPORT FILTER
  // ----------------------------------------------------------

  const reportRecords = useMemo(() => {
    if (reportType === "daily") {
      return allAttendanceRecords.filter(
        (record) => record.date === selectedDate,
      );
    }

    if (reportType === "monthly") {
      return allAttendanceRecords.filter(
        (record) => record.date.startsWith(selectedMonth),
      );
    }

    return allAttendanceRecords;
  }, [
    allAttendanceRecords,
    reportType,
    selectedDate,
    selectedMonth,
  ]);

  // ----------------------------------------------------------
  // FILTER RECORDS
  // ----------------------------------------------------------

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    return reportRecords.filter((record) => {
      if (
        selectedBatch !== "all" &&
        record.batchId !== selectedBatch
      ) {
        return false;
      }

      if (
        selectedClass !== "all" &&
        record.className !== selectedClass
      ) {
        return false;
      }

      if (
        selectedStatus !== "all" &&
        record.status !== selectedStatus
      ) {
        return false;
      }

      if (query) {
        const searchable = [
          record.studentName,
          record.studentCode,
          record.batchName,
          record.className,
          record.studentId,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [
    reportRecords,
    selectedBatch,
    selectedClass,
    selectedStatus,
    search,
  ]);

  // ----------------------------------------------------------
  // STATISTICS
  // ----------------------------------------------------------

  const statistics = useMemo(
    () => getAttendanceStats(filteredRecords),
    [filteredRecords],
  );

  // ----------------------------------------------------------
  // CLASS-WISE REPORT
  // ----------------------------------------------------------

  const classReports = useMemo(() => {
    return groupAttendance(filteredRecords, "className").sort(
      (a, b) => a.name.localeCompare(b.name),
    );
  }, [filteredRecords]);

  // ----------------------------------------------------------
  // BATCH-WISE REPORT
  // ----------------------------------------------------------

  const batchReports = useMemo(() => {
    return groupAttendance(filteredRecords, "batchId")
      .map((group) => {
        const batch = batches.find(
          (item) => getId(item) === group.key,
        );

        return {
          ...group,
          batchName: batch ? getBatchName(batch) : "Unknown batch",
          className: batch ? getClassName(batch) : "—",
        };
      })
      .sort((a, b) => a.batchName.localeCompare(b.batchName));
  }, [filteredRecords, batches]);

  // ----------------------------------------------------------
  // AVAILABLE FILTER OPTIONS
  // ----------------------------------------------------------

  const availableClasses = useMemo(() => {
    return [
      ...new Set(
        allAttendanceRecords
          .map((record) => record.className)
          .filter(Boolean),
      ),
    ].sort();
  }, [allAttendanceRecords]);

  const availableBatches = useMemo(() => {
    return batches.filter((batch) => {
      const hasAttendance = (batch?.data?.attendance || []).length > 0;

      if (!hasAttendance) return false;

      if (
        selectedClass !== "all" &&
        getClassName(batch) !== selectedClass
      ) {
        return false;
      }

      return true;
    });
  }, [batches, selectedClass]);

  // ----------------------------------------------------------
  // RESET FILTERS WHEN REPORT CHANGES
  // ----------------------------------------------------------

  const handleReportChange = (value) => {
    setReportType(value);
    setSelectedBatch("all");
    setSelectedClass("all");
    setSelectedStatus("all");
    setSearch("");
  };

  // ----------------------------------------------------------
  // LOADING / ERROR
  // ----------------------------------------------------------

  if (loading || studentsLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-brand-muted" />
      </div>
    );
  }

  if (error || studentsError) {
    const currentError = error || studentsError;

    return (
      <div className="rounded-xl border border-red-200 bg-brand-card p-6">
        <div className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle size={18} />
          {currentError?.message || "Could not load attendance data."}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 rounded-lg bg-brand-dark px-4 py-2 text-sm text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-brand-dark">
            Attendance
          </h1>

          <p className="mt-1 text-sm text-brand-muted">
            Monitor attendance across all classes and batches.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="flex items-center justify-center gap-2 rounded-lg border border-brand-border bg-brand-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-brand-bg"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* REPORT TYPE */}

      <div className="flex flex-wrap gap-2 rounded-xl border border-brand-border bg-brand-card p-2">
        {REPORT_TYPES.map((report) => {
          const Icon = report.icon;
          const active = reportType === report.value;

          return (
            <button
              key={report.value}
              type="button"
              onClick={() => handleReportChange(report.value)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-brand-dark text-white"
                  : "text-brand-muted hover:bg-brand-bg"
              }`}
            >
              <Icon size={16} />
              {report.label}
            </button>
          );
        })}
      </div>

      {/* REPORT PERIOD */}

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        {reportType === "daily" && (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CalendarDays size={17} />
              Attendance date
            </div>

            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="input w-auto"
            />

            <button
              type="button"
              onClick={() => setSelectedDate(getLocalDate())}
              className="btn btn-secondary min-h-0 px-3 py-1.5 text-xs"
            >
              Today
            </button>
          </>
        )}

        {reportType === "monthly" && (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CalendarRange size={17} />
              Attendance month
            </div>

            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="input w-auto"
            />

            <span className="text-xs text-brand-muted">
              Based on recorded attendance sessions.
            </span>
          </>
        )}

        {reportType === "class" && (
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <GraduationCap size={18} />
            Class-wise attendance report
          </div>
        )}

        {reportType === "batch" && (
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Layers size={18} />
            Batch-wise attendance report
          </div>
        )}
      </div>

      {/* FILTERS */}

      <div className="card flex flex-col gap-3 p-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search student, ID, class or batch..."
            className="input pl-10 pr-3"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select
            value={selectedClass}
            onChange={(event) => {
              setSelectedClass(event.target.value);
              setSelectedBatch("all");
            }}
            className="select"
          >
            <option value="all">All classes</option>

            {availableClasses.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </select>

          <select
            value={selectedBatch}
            onChange={(event) => setSelectedBatch(event.target.value)}
            className="select"
          >
            <option value="all">All batches</option>

            {availableBatches.map((batch) => (
              <option key={getId(batch)} value={getId(batch)}>
                {getBatchName(batch)}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="select"
          >
            <option value="all">All statuses</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
            <option value="excused">Excused</option>
          </select>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total marked"
          value={statistics.total}
          icon={Users}
          color="zinc"
        />

        <StatCard
          label="Present"
          value={statistics.present}
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          label="Absent"
          value={statistics.absent}
          icon={XCircle}
          color="red"
        />

        <StatCard
          label="Late"
          value={statistics.late}
          icon={Clock}
          color="amber"
        />

        <StatCard
          label="Excused"
          value={statistics.excused}
          icon={ClipboardList}
          color="blue"
        />
      </div>

      {/* ATTENDANCE RATE */}

      <div className="rounded-xl border border-brand-border bg-brand-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-foreground">
              Attendance rate
            </p>

            <p className="mt-1 text-xs text-brand-muted">
              Present and late records divided by all marked records.
            </p>
          </div>

          <span className="text-2xl font-semibold tabular-nums text-brand-dark">
            {statistics.attendanceRate}%
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand-bg">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${statistics.attendanceRate}%` }}
          />
        </div>
      </div>

      {/* CLASS-WISE REPORT */}

      {reportType === "class" && (
        <ReportTable
          title="Class-wise attendance"
          subtitle="Attendance summary grouped by class."
          count={classReports.length}
          emptyMessage="No class attendance records found."
        >
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-brand-bg text-xs text-brand-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Sessions</th>
                <th className="px-5 py-3 font-medium">Present</th>
                <th className="px-5 py-3 font-medium">Absent</th>
                <th className="px-5 py-3 font-medium">Late</th>
                <th className="px-5 py-3 font-medium">Excused</th>
                <th className="px-5 py-3 font-medium">Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-brand-border">
              {classReports.map((report) => (
                <tr key={report.key} className="hover:bg-brand-bg">
                  <td className="px-5 py-3.5 font-medium text-foreground">
                    {report.name}
                  </td>

                  <td className="px-5 py-3.5 text-brand-muted">
                    {report.studentsCount}
                  </td>

                  <td className="px-5 py-3.5 text-brand-muted">
                    {report.sessions}
                  </td>

                  <td className="px-5 py-3.5 text-green-700">
                    {report.present}
                  </td>

                  <td className="px-5 py-3.5 text-red-700">
                    {report.absent}
                  </td>

                  <td className="px-5 py-3.5 text-amber-700">
                    {report.late}
                  </td>

                  <td className="px-5 py-3.5 text-brand-primary">
                    {report.excused}
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-foreground">
                    {report.attendanceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportTable>
      )}

      {/* BATCH-WISE REPORT */}

      {reportType === "batch" && (
        <ReportTable
          title="Batch-wise attendance"
          subtitle="Attendance summary grouped by batch."
          count={batchReports.length}
          emptyMessage="No batch attendance records found."
        >
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-brand-bg text-xs text-brand-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Batch</th>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Sessions</th>
                <th className="px-5 py-3 font-medium">Present</th>
                <th className="px-5 py-3 font-medium">Absent</th>
                <th className="px-5 py-3 font-medium">Late</th>
                <th className="px-5 py-3 font-medium">Excused</th>
                <th className="px-5 py-3 font-medium">Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-brand-border">
              {batchReports.map((report) => (
                <tr key={report.key} className="hover:bg-brand-bg">
                  <td className="px-5 py-3.5 font-medium text-foreground">
                    {report.batchName}
                  </td>

                  <td className="px-5 py-3.5 text-brand-muted">
                    {report.className}
                  </td>

                  <td className="px-5 py-3.5 text-brand-muted">
                    {report.studentsCount}
                  </td>

                  <td className="px-5 py-3.5 text-brand-muted">
                    {report.sessions}
                  </td>

                  <td className="px-5 py-3.5 text-green-700">
                    {report.present}
                  </td>

                  <td className="px-5 py-3.5 text-red-700">
                    {report.absent}
                  </td>

                  <td className="px-5 py-3.5 text-amber-700">
                    {report.late}
                  </td>

                  <td className="px-5 py-3.5 text-brand-primary">
                    {report.excused}
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-foreground">
                    {report.attendanceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportTable>
      )}

      {/* DAILY / MONTHLY RECORDS */}

      {(reportType === "daily" || reportType === "monthly") && (
        <ReportTable
          title={
            reportType === "daily"
              ? "Daily attendance records"
              : "Monthly attendance records"
          }
          subtitle={
            reportType === "daily"
              ? selectedDate
              : `Attendance for ${selectedMonth}`
          }
          count={filteredRecords.length}
          emptyMessage="No attendance records found for the selected period and filters."
        >
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-brand-bg text-xs text-brand-muted">
              <tr>
                {reportType === "monthly" && (
                  <th className="px-5 py-3 font-medium">Date</th>
                )}

                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Student ID</th>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Batch</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-brand-border">
              {filteredRecords
                .slice()
                .sort((a, b) => {
                  if (a.date !== b.date) {
                    return b.date.localeCompare(a.date);
                  }

                  return a.studentName.localeCompare(b.studentName);
                })
                .map((record, index) => (
                  <tr
                    key={`${record.batchId}-${record.studentId}-${record.date}-${index}`}
                    className="hover:bg-brand-bg"
                  >
                    {reportType === "monthly" && (
                      <td className="px-5 py-3.5 text-brand-muted">
                        {record.date}
                      </td>
                    )}

                    <td className="px-5 py-3.5">
                      <span className="font-medium text-foreground">
                        {record.studentName}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-brand-muted">
                      {record.studentCode}
                    </td>

                    <td className="px-5 py-3.5 text-brand-muted">
                      {record.className}
                    </td>

                    <td className="px-5 py-3.5 text-brand-muted">
                      {record.batchName}
                    </td>

                    <td className="px-5 py-3.5">
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </ReportTable>
      )}
    </div>
  );
};

// ============================================================
// STAT CARD
// ============================================================

const STAT_COLORS = {
  zinc: "bg-brand-bg text-foreground",
  green: "bg-green-50 text-green-700",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-brand-primary/10 text-brand-primary",
};

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-brand-border bg-brand-card p-4">
    <div className="flex items-center justify-between">
      <span className="text-sm text-brand-muted">{label}</span>

      <div className={`rounded-lg p-2 ${STAT_COLORS[color]}`}>
        <Icon size={17} />
      </div>
    </div>

    <p className="mt-3 text-2xl font-semibold tabular-nums text-brand-dark">
      {value}
    </p>
  </div>
);

// ============================================================
// REPORT TABLE WRAPPER
// ============================================================

const ReportTable = ({
  title,
  subtitle,
  count,
  emptyMessage,
  children,
}) => {
  const isEmpty = count === 0;

  return (
    <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
      <div className="flex flex-col justify-between gap-2 border-b border-brand-border p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-brand-dark">{title}</h2>

          <p className="mt-1 text-xs text-brand-muted">{subtitle}</p>
        </div>

        <span className="text-xs text-brand-muted">
          {count} {count === 1 ? "record" : "records"}
        </span>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
          <ClipboardList size={32} className="text-brand-muted/50" />

          <h3 className="mt-3 text-sm font-semibold text-foreground">
            No attendance records found
          </h3>

          <p className="mt-1 max-w-sm text-xs text-brand-muted">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">{children}</div>
      )}
    </div>
  );
};

// ============================================================
// STATUS BADGE
// ============================================================

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return (
      <span className="rounded-full border border-brand-border bg-brand-bg px-2.5 py-1 text-xs text-brand-muted">
        {status || "Unknown"}
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.color}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
};

export default Attendance;