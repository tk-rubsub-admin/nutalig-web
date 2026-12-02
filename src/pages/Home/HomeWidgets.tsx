import {
  Business,
  Add,
  CalendarMonth,
  DeleteOutline,
  Edit,
  FlightTakeoff,
  LocalShipping,
  EventAvailable,
  Groups,
  MeetingRoom,
  FlightLand,
  Factory
} from '@mui/icons-material';
import { HouseArrowLeft } from 'lucide-react';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Chip,
  Grid,
  TextField,
  Tooltip,
  Stack,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useHistory } from 'react-router-dom';
import { ScheduleXCalendar, useCalendarApp } from '@schedule-x/react';
import { createEventsServicePlugin } from '@schedule-x/events-service';
import { viewMonthGrid } from '@schedule-x/calendar';
import { darken, getLuminance, lighten, readableColor } from 'polished';
import dayjs from 'dayjs';
import 'temporal-polyfill/global';
import '@schedule-x/theme-default';
import ConfirmDialog from 'components/ConfirmDialog';
import UserTodoPanel from 'components/UserTodoPanel';
import {
  createMyCalendarEvent,
  deleteMyCalendarEvent,
  getCalendarEvents,
  getMyCalendarEvents,
  updateMyCalendarEvent
} from 'services/Calendar/calendar-api';
import {
  CalendarEventDto,
  CreateMyCalendarEventRequest,
  UpdateMyCalendarEventRequest
} from 'services/Calendar/calendar-type';
import { ROUTE_PATHS } from 'routes';

const Temporal = (
  globalThis as typeof globalThis & {
    Temporal: typeof import('temporal-polyfill').Temporal;
  }
).Temporal;
const DASHBOARD_TIME_ZONE = 'Asia/Bangkok';
const DEFAULT_CALENDAR_COLOR = '#64748b';

const normalizeCalendarColor = (value?: string | null) => {
  const color = (value || DEFAULT_CALENDAR_COLOR).trim();
  if (color.startsWith('#')) {
    return color;
  }

  if (/^[0-9a-f]{3,8}$/i.test(color)) {
    return `#${color}`;
  }

  return DEFAULT_CALENDAR_COLOR;
};

const buildCalendarColorName = (colorCode: string) =>
  `calendar-${colorCode.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'default'}`;

const buildCalendarColors = (colorCode: string) => {
  const main = normalizeCalendarColor(colorCode);
  const container = getLuminance(main) < 0.5 ? lighten(0.36, main) : darken(0.08, main);
  const onContainer = readableColor(container, '#000', '#fff');

  return {
    main,
    container,
    onContainer
  };
};

interface CalendarMonthGridEventProps {
  calendarEvent: {
    title?: string;
    start?: unknown;
    calendarEventId?: number;
    calendarId?: string;
    eventType?: string | null;
    status?: string | null;
    sourceModule?: string | null;
  };
  compact?: boolean;
}

interface CalendarDialogEvent {
  id?: number;
  title?: string;
  description?: string | null;
  location?: string | null;
  start?: string | { year: number; month: number; day: number; hour?: number; minute?: number };
  end?: string | { year: number; month: number; day: number; hour?: number; minute?: number };
  eventType?: string | null;
  status?: string | null;
  remark?: string | null;
  sourceModule?: string | null;
  sourceId?: string | null;
  rawStart?: string;
  rawEnd?: string;
  allDay?: boolean | null;
}

function getCalendarEventIcon(calendarEvent: CalendarMonthGridEventProps['calendarEvent']) {
  const eventType = calendarEvent.eventType?.trim().toUpperCase();

  if (eventType === 'AIR_SHIPPING') {
    return FlightLand;
  }

  if (eventType === 'SEA_SHIPPING' || eventType === 'LAND_SHIPPING') {
    return LocalShipping;
  }

  if (eventType === 'INTERNAL') {
    return MeetingRoom;
  }

  if (eventType === 'PO_PRODUCTION_DUE') {
    return Factory;
  }

  if (eventType === 'PO_WAREHOUSE_ARRIVAL') {
    return HouseArrowLeft;
  }

  if (eventType === 'HOLIDAY' || eventType === 'CHINA_HOLIDAY') {
    return EventAvailable;
  }

  return CalendarMonth;
}

function getCalendarEventTime(start?: unknown): string | null {
  if (!start || typeof start !== 'object' || !('hour' in start) || !('minute' in start)) {
    return null;
  }

  const calendarDateTime = start as { hour: number; minute: number };
  return `${String(calendarDateTime.hour).padStart(2, '0')}:${String(
    calendarDateTime.minute
  ).padStart(2, '0')}`;
}

function CalendarMonthGridEvent({
  calendarEvent,
  compact = false
}: CalendarMonthGridEventProps): JSX.Element {
  const Icon = getCalendarEventIcon(calendarEvent);
  const colorName = calendarEvent.calendarId || buildCalendarColorName(DEFAULT_CALENDAR_COLOR);
  const startTime = getCalendarEventTime(calendarEvent.start);
  const fullTitle = calendarEvent.title || '-';

  return (
    <Tooltip title={fullTitle} arrow placement="top" enterDelay={300}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 0 : 0.5,
          width: compact ? 8 : '100%',
          height: compact ? 8 : '100%',
          minHeight: compact ? 8 : 28,
          minWidth: compact ? 8 : 0,
          flex: compact ? '0 0 8px' : undefined,
          px: compact ? 0 : 0.75,
          py: compact ? 0 : 0.5,
          borderRadius: compact ? 999 : 'var(--sx-rounding-extra-small)',
          color: compact ? 'transparent' : `var(--sx-color-on-${colorName}-container)`,
          backgroundColor: compact
            ? `var(--sx-color-${colorName})`
            : `var(--sx-color-${colorName}-container)`,
          borderInlineStart: compact ? 'none' : `4px solid var(--sx-color-${colorName})`,
          overflow: 'hidden'
        }}>
        {compact ? null : (
          <>
            <Icon
              style={{
                width: compact ? 12 : 14,
                height: compact ? 12 : 14,
                flexShrink: 0
              }}
            />
            {startTime ? (
              <Typography
                component="span"
                sx={{
                  flexShrink: 0,
                  fontSize: compact ? 10 : 12,
                  fontWeight: 700,
                  lineHeight: 1.2
                }}>
                {startTime}
              </Typography>
            ) : null}
            <Typography
              component="span"
              sx={{
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: compact ? 10 : 12,
                fontWeight: 700,
                lineHeight: 1.2
              }}>
              {fullTitle}
            </Typography>
          </>
        )}
      </Box>
    </Tooltip>
  );
}

const applyCalendarColors = (
  definitions: Record<
    string,
    { colorName: string; lightColors: { main: string; container: string; onContainer: string } }
  >
) => {
  if (typeof document === 'undefined') {
    return;
  }

  Object.values(definitions).forEach((definition) => {
    const { colorName, lightColors } = definition;
    document.documentElement.style.setProperty(`--sx-color-${colorName}`, lightColors.main);
    document.documentElement.style.setProperty(
      `--sx-color-${colorName}-container`,
      lightColors.container
    );
    document.documentElement.style.setProperty(
      `--sx-color-on-${colorName}-container`,
      lightColors.onContainer
    );
  });
};

const getDefaultCalendarStart = () =>
  dayjs().add(1, 'day').hour(12).minute(0).second(0).millisecond(0).toISOString();

const getDefaultCalendarEnd = () =>
  dayjs().add(1, 'day').hour(13).minute(0).second(0).millisecond(0).toISOString();

export default function HomeWidgets(): JSX.Element {
  const history = useHistory();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState<CalendarDialogEvent | null>(
    null
  );
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<Temporal.PlainDate | null>(null);
  const [isCalendarDayEventsDialogOpen, setIsCalendarDayEventsDialogOpen] = useState(false);
  const [isCreateCalendarDialogOpen, setIsCreateCalendarDialogOpen] = useState(false);
  const [isDeleteCalendarConfirmOpen, setIsDeleteCalendarConfirmOpen] = useState(false);
  const [editingCalendarEventId, setEditingCalendarEventId] = useState<number | null>(null);
  const [createCalendarForm, setCreateCalendarForm] = useState<CreateMyCalendarEventRequest>({
    title: '',
    description: '',
    start: getDefaultCalendarStart(),
    end: getDefaultCalendarEnd(),
    allDay: false,
    remark: ''
  });
  const { data: sharedCalendarEventsData } = useQuery<CalendarEventDto[]>(
    ['calendar-events'],
    () => getCalendarEvents(),
    {
      refetchOnWindowFocus: false
    }
  );
  const { data: myCalendarEventsData } = useQuery<CalendarEventDto[]>(
    ['my-calendar-events'],
    () => getMyCalendarEvents(),
    {
      refetchOnWindowFocus: false
    }
  );
  const createCalendarMutation = useMutation(
    (payload: CreateMyCalendarEventRequest) => createMyCalendarEvent(payload),
    {
      onSuccess: async () => {
        await queryClient.invalidateQueries(['my-calendar-events']);
        await queryClient.refetchQueries(['my-calendar-events'], { active: true });
        setIsCreateCalendarDialogOpen(false);
        setCreateCalendarForm({
          title: '',
          description: '',
          start: getDefaultCalendarStart(),
          end: getDefaultCalendarEnd(),
          allDay: false,
          remark: ''
        });
      }
    }
  );
  const updateCalendarMutation = useMutation(
    ({ eventId, payload }: { eventId: number; payload: UpdateMyCalendarEventRequest }) =>
      updateMyCalendarEvent(eventId, payload),
    {
      onSuccess: async () => {
        await queryClient.invalidateQueries(['my-calendar-events']);
        await queryClient.refetchQueries(['my-calendar-events'], { active: true });
        setIsCreateCalendarDialogOpen(false);
        setEditingCalendarEventId(null);
        setSelectedCalendarEvent(null);
        setCreateCalendarForm({
          title: '',
          description: '',
          start: getDefaultCalendarStart(),
          end: getDefaultCalendarEnd(),
          allDay: false,
          remark: ''
        });
      }
    }
  );
  const deleteCalendarMutation = useMutation((eventId: number) => deleteMyCalendarEvent(eventId), {
    onSuccess: async () => {
      await queryClient.invalidateQueries(['my-calendar-events']);
      await queryClient.refetchQueries(['my-calendar-events'], { active: true });
      setSelectedCalendarEvent(null);
    }
  });
  const calendarEventsData = useMemo(
    () => [...(sharedCalendarEventsData || []), ...(myCalendarEventsData || [])],
    [myCalendarEventsData, sharedCalendarEventsData]
  );

  const calendarDefinitions = useMemo(() => {
    const definitions: Record<
      string,
      {
        colorName: string;
        lightColors: { main: string; container: string; onContainer: string };
        darkColors: { main: string; container: string; onContainer: string };
      }
    > = {};

    const uniqueColorCodes = new Set(
      (calendarEventsData || [])
        .filter((event) => event.active !== false)
        .map((event) => normalizeCalendarColor(event.colorCode))
    );

    uniqueColorCodes.forEach((colorCode) => {
      const colorName = buildCalendarColorName(colorCode);
      const colors = buildCalendarColors(colorCode);
      definitions[colorName] = {
        colorName,
        lightColors: colors,
        darkColors: colors
      };
    });

    return definitions;
  }, [calendarEventsData]);

  const toCalendarDateTime = (value: string) =>
    Temporal.Instant.from(dayjs(value).toISOString()).toZonedDateTimeISO(DASHBOARD_TIME_ZONE);

  const getCalendarDateKey = (value: unknown): string => {
    if (!value) {
      return '';
    }

    if (typeof value === 'string') {
      return value.slice(0, 10);
    }

    if (typeof value === 'object' && value !== null && 'year' in value && 'month' in value && 'day' in value) {
      const dateValue = value as { year: number; month: number; day: number };
      return `${String(dateValue.year).padStart(4, '0')}-${String(dateValue.month).padStart(2, '0')}-${String(
        dateValue.day
      ).padStart(2, '0')}`;
    }

    return String(value).slice(0, 10);
  };

  const getCalendarTimeKey = (value: unknown): string => {
    if (!value || typeof value !== 'object') {
      return '00:00:00';
    }

    if ('hour' in value && 'minute' in value) {
      const timeValue = value as { hour: number; minute: number; second?: number };
      return `${String(timeValue.hour).padStart(2, '0')}:${String(timeValue.minute).padStart(2, '0')}:${String(
        timeValue.second || 0
      ).padStart(2, '0')}`;
    }

    return '00:00:00';
  };

  const getCalendarSortKey = (event: { start?: unknown; end?: unknown }) =>
    `${getCalendarDateKey(event.start)}T${getCalendarTimeKey(event.start)}`;

  const isCalendarEventOnDay = (event: { start?: unknown; end?: unknown }, day: Temporal.PlainDate) => {
    const dayKey = day.toString();
    const startKey = getCalendarDateKey(event.start);
    const endKey = getCalendarDateKey(event.end || event.start);

    return startKey <= dayKey && endKey >= dayKey;
  };

  const eventsServicePlugin = useMemo(() => createEventsServicePlugin(), []);

  const calendarApp = useCalendarApp(
    {
      datePicker: {
        disabled: true
      },
      callbacks: {
        onEventClick: (event) => {
          const resolvedCalendarEventId =
            typeof event.calendarEventId === 'number' && Number.isFinite(event.calendarEventId)
              ? event.calendarEventId
              : typeof event.id === 'string' || typeof event.id === 'number'
                ? Number(String(event.id).split('-')[0])
                : undefined;
          const sourceCalendarEvent = calendarEventsData.find(
            (calendarEvent) => calendarEvent.id === resolvedCalendarEventId
          );

          setSelectedCalendarEvent({
            id: Number.isFinite(resolvedCalendarEventId) ? resolvedCalendarEventId : undefined,
            title: event.title,
            description: event.description,
            location: event.location,
            start: event.start,
            end: event.end,
            eventType: event.eventType,
            status: event.status,
            remark: event.remark,
            rawStart: sourceCalendarEvent?.start,
            rawEnd: sourceCalendarEvent?.end,
            allDay: sourceCalendarEvent?.allDay,
            sourceModule: sourceCalendarEvent?.sourceModule,
            sourceId: sourceCalendarEvent?.sourceId
          });
        },
        onClickPlusEvents: (date) => {
          setSelectedCalendarDay(date);
          setIsCalendarDayEventsDialogOpen(true);
        }
      },
      views: [viewMonthGrid],
      selectedDate: Temporal.PlainDate.from(dayjs().format('YYYY-MM-DD')),
      monthGridOptions: {
        nEventsPerDay: isMobile ? 5 : 2
      }
    },
    [calendarEventsData, eventsServicePlugin]
  );

  const expandAllDayCalendarEvent = (event: CalendarEventDto) => {
    if (!event.allDay) {
      return [
        {
          id: String(event.id),
          calendarEventId: event.id,
          title: event.title,
          start: toCalendarDateTime(event.start),
          end: toCalendarDateTime(event.end),
          description: event.description ?? undefined,
          location: event.location ?? undefined,
          calendarId: buildCalendarColorName(normalizeCalendarColor(event.colorCode)),
          eventType: event.eventType,
          status: event.status,
          remark: event.remark ?? undefined,
          sourceModule: event.sourceModule ?? undefined,
          sourceId: event.sourceId ?? undefined
        }
      ];
    }

    const startDate = dayjs(event.start).startOf('day');
    const inclusiveEndDate = dayjs(event.end).subtract(1, 'day').startOf('day');
    const lastDate = inclusiveEndDate.isBefore(startDate, 'day') ? startDate : inclusiveEndDate;
    const colorCode = normalizeCalendarColor(event.colorCode);
    const calendarId = buildCalendarColorName(colorCode);
    const items = [];
    let currentDate = startDate;

    while (currentDate.isSame(lastDate, 'day') || currentDate.isBefore(lastDate, 'day')) {
      const plainDate = Temporal.PlainDate.from(currentDate.format('YYYY-MM-DD'));
      const fragmentKey = currentDate.format('YYYY-MM-DD');
      items.push({
        id: `${event.id}-${fragmentKey}`,
        calendarEventId: event.id,
        title: event.title,
        start: plainDate,
        end: plainDate,
        description: event.description ?? undefined,
        location: event.location ?? undefined,
        calendarId,
        eventType: event.eventType,
        status: event.status,
        remark: event.remark ?? undefined,
        sourceModule: event.sourceModule ?? undefined,
        sourceId: event.sourceId ?? undefined
      });
      currentDate = currentDate.add(1, 'day');
    }

    return items;
  };

  const scheduleXEvents = useMemo(
    () =>
      (calendarEventsData || [])
        .filter((event) => event.active !== false)
        .flatMap((event) => expandAllDayCalendarEvent(event)),
    [calendarEventsData]
  );

  const calendarCustomComponents = useMemo(
    () => ({
      monthGridEvent: (props: CalendarMonthGridEventProps) => (
        <CalendarMonthGridEvent {...props} compact={isMobile} />
      )
    }),
    [isMobile]
  );

  useEffect(() => {
    if (!calendarApp) {
      return;
    }

    const timer = window.setTimeout(() => {
      eventsServicePlugin.$app.config.calendars.value = calendarDefinitions;
      applyCalendarColors(calendarDefinitions);
      eventsServicePlugin.set(scheduleXEvents);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [calendarApp, calendarDefinitions, eventsServicePlugin, scheduleXEvents]);

  const formatCalendarDialogDateTime = (value?: CalendarDialogEvent['start']) => {
    if (!value) return '-';
    if (typeof value === 'string') {
      return dayjs(value).format('DD/MM/YYYY HH:mm');
    }

    const hasTime = typeof value.hour === 'number' && typeof value.minute === 'number';
    return dayjs(
      new Date(
        value.year,
        Math.max(value.month - 1, 0),
        value.day,
        hasTime ? value.hour || 0 : 0,
        hasTime ? value.minute || 0 : 0
      )
    ).format(hasTime ? 'DD/MM/YYYY HH:mm' : 'DD/MM/YYYY');
  };

  const handleCreateCalendarEvent = () => {
    if (!createCalendarForm.title?.trim()) {
      return;
    }
    const payload: CreateMyCalendarEventRequest = {
      title: createCalendarForm.title.trim(),
      description: createCalendarForm.description?.trim() || null,
      start: createCalendarForm.start,
      end: createCalendarForm.end,
      allDay: Boolean(createCalendarForm.allDay),
      remark: createCalendarForm.remark?.trim() || null
    };

    if (editingCalendarEventId) {
      updateCalendarMutation.mutate({
        eventId: editingCalendarEventId,
        payload
      });
      return;
    }

    createCalendarMutation.mutate(payload);
  };

  const isPrivateCalendarEvent =
    selectedCalendarEvent?.eventType?.trim().toUpperCase() === 'PRIVATE' &&
    typeof selectedCalendarEvent?.id === 'number' &&
    Number.isFinite(selectedCalendarEvent.id);

  const isSavingCalendarEvent =
    createCalendarMutation.isLoading || updateCalendarMutation.isLoading;

  const handleOpenCreateCalendarDialog = () => {
    setEditingCalendarEventId(null);
    setCreateCalendarForm({
      title: '',
      description: '',
      start: getDefaultCalendarStart(),
      end: getDefaultCalendarEnd(),
      allDay: false,
      remark: ''
    });
    setIsCreateCalendarDialogOpen(true);
  };

  const handleEditCalendarEvent = () => {
    if (!selectedCalendarEvent?.id || !isPrivateCalendarEvent) {
      return;
    }

    setEditingCalendarEventId(selectedCalendarEvent.id);
    setCreateCalendarForm({
      title: selectedCalendarEvent.title || '',
      description: selectedCalendarEvent.description || '',
      start: selectedCalendarEvent.rawStart || getDefaultCalendarStart(),
      end: selectedCalendarEvent.rawEnd || getDefaultCalendarEnd(),
      allDay: Boolean(selectedCalendarEvent.allDay),
      remark: selectedCalendarEvent.remark || ''
    });
    setSelectedCalendarEvent(null);
    setIsCreateCalendarDialogOpen(true);
  };

  const handleDeleteCalendarEvent = () => {
    if (!selectedCalendarEvent?.id || !isPrivateCalendarEvent) {
      return;
    }
    setIsDeleteCalendarConfirmOpen(true);
  };

  const selectedCalendarDayEvents = useMemo(() => {
    if (!selectedCalendarDay) {
      return [];
    }

    return scheduleXEvents
      .filter((event) => isCalendarEventOnDay(event, selectedCalendarDay))
      .sort((left, right) => getCalendarSortKey(left).localeCompare(getCalendarSortKey(right)));
  }, [scheduleXEvents, selectedCalendarDay]);

  const handleConfirmDeleteCalendarEvent = () => {
    if (!selectedCalendarEvent?.id || !isPrivateCalendarEvent) {
      setIsDeleteCalendarConfirmOpen(false);
      return;
    }

    deleteCalendarMutation.mutate(selectedCalendarEvent.id, {
      onSettled: () => {
        setIsDeleteCalendarConfirmOpen(false);
      }
    });
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={3}>
        <UserTodoPanel
          maxItems={10}
          onViewMore={() => {
            history.push(ROUTE_PATHS.TODO_MANAGEMENT);
          }}
        />
      </Grid>
      <Grid item xs={12} md={9}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <CalendarMonth fontSize="small" />
            <Typography variant="h6" component="h1">
              ปฏิทิน Nutalig
            </Typography>
          </Stack>
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenCreateCalendarDialog}>
            เพิ่มปฏิทิน
          </Button>
        </Stack>
        <Box
          sx={{
            mt: 1,
            height: isMobile ? 560 : 760,
            overflow: 'hidden',
            borderRadius: 0,
            bgcolor: isMobile ? '#f5f5f7' : 'transparent',
            border: isMobile ? '1px solid rgba(15, 23, 42, 0.08)' : 'none',
            boxShadow: isMobile ? '0 18px 40px rgba(15, 23, 42, 0.08)' : 'none',
            p: isMobile ? 1 : 0,
            '& .sx__calendar': {
              height: '100%',
              border: 'none',
              borderRadius: 0,
              backgroundColor: isMobile ? '#ffffff' : 'transparent',
              overflow: 'hidden'
            },
            '& .sx__calendar-wrapper': {
              height: isMobile ? 560 : 760,
              minHeight: isMobile ? 560 : 760
            },
            '& .sx__date-input-wrapper, & .sx__date-picker-popup': {
              display: 'none'
            },
            '& .sx__view-container': {
              backgroundColor: 'transparent'
            },
            '& .sx__calendar-header': {
              paddingInline: isMobile ? '16px' : undefined,
              paddingBlock: isMobile ? '12px 8px' : undefined,
              backgroundColor: isMobile ? '#ffffff' : undefined,
              borderBottom: isMobile ? '1px solid rgba(15, 23, 42, 0.06)' : undefined
            },
            '& .sx__calendar-header-content': {
              fontSize: isMobile ? '1rem' : undefined,
              fontWeight: isMobile ? 700 : undefined,
              letterSpacing: isMobile ? '-0.02em' : undefined,
              color: isMobile ? '#111827' : undefined
            },
            '& .sx__month-grid': {
              paddingInline: isMobile ? '6px' : 0,
              paddingBottom: isMobile ? '8px' : 0,
              backgroundColor: isMobile ? '#ffffff' : 'transparent'
            },
            '& .sx__month-grid-day-name-row': {
              paddingInline: isMobile ? '6px' : 0,
              marginBottom: isMobile ? '4px' : 0,
              color: isMobile ? '#6b7280' : undefined,
              fontSize: isMobile ? '0.7rem' : undefined,
              fontWeight: isMobile ? 700 : undefined,
              textTransform: isMobile ? 'uppercase' : undefined,
              letterSpacing: isMobile ? '0.08em' : undefined
            },
            '& .sx__month-grid-wrapper': {
              height: '100%'
            },
            '& .sx__month-grid-week': {
              minHeight: 0
            },
            '& .sx__month-grid-day': {
              position: 'relative',
              minHeight: 0,
              overflow: 'hidden',
              ...(isMobile
                ? {
                  borderRadius: 0,
                  margin: '2px',
                  border: '1px solid rgba(148, 163, 184, 0.14)',
                  backgroundColor: '#fbfbfd',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.65)'
                }
                : {})
            },
            '& .sx__month-grid-day:has(.sx__month-grid-day__header-date.sx__is-today)': {
              backgroundColor: isMobile ? 'rgba(59, 130, 246, 0.1)' : 'rgba(25, 118, 210, 0.08)'
            },
            '& .sx__month-grid-day:has(.sx__month-grid-day__header-date.sx__is-today)::before': {
              content: '""',
              position: 'absolute',
              inset: 0,
              border: isMobile
                ? '1.5px solid rgba(59, 130, 246, 0.35)'
                : '1px solid rgba(25, 118, 210, 0.28)',
              pointerEvents: 'none',
              boxSizing: 'border-box',
              zIndex: 0
            },
            '& .sx__month-grid-day:has(.sx__month-grid-day__header-date.sx__is-today) > *': {
              position: 'relative',
              zIndex: 1
            },
            '& .sx__month-grid-day__header': {
              paddingInline: isMobile ? '8px' : undefined,
              paddingTop: isMobile ? '8px' : undefined
            },
            '& .sx__month-grid-day__header-date': {
              width: isMobile ? 28 : undefined,
              height: isMobile ? 28 : undefined,
              borderRadius: isMobile ? '50%' : undefined,
              display: isMobile ? 'inline-flex' : undefined,
              alignItems: isMobile ? 'center' : undefined,
              justifyContent: isMobile ? 'center' : undefined,
              fontSize: isMobile ? '0.85rem' : undefined,
              fontWeight: isMobile ? 700 : undefined
            },
            '& .sx__month-grid-day__header-date.sx__is-today': {
              backgroundColor: isMobile ? '#111827' : undefined,
              color: isMobile ? '#ffffff' : undefined
            },
            '& .sx__month-grid-day__events': {
              overflow: 'hidden',
              paddingInline: isMobile ? '6px' : undefined,
              paddingBottom: isMobile ? '6px' : undefined,
              gap: isMobile ? '3px' : undefined,
              alignItems: isMobile ? 'flex-start' : undefined,
              flexWrap: isMobile ? 'wrap' : undefined
            },
            '& .sx__month-grid-event': {
              minHeight: isMobile ? 10 : 28,
              height: isMobile ? 10 : undefined,
              width: isMobile ? 8 : undefined,
              flex: isMobile ? '0 0 8px' : undefined
            },
            '& .sx__month-grid-day--other-month': {
              opacity: isMobile ? 0.42 : undefined
            }
          }}>
          {calendarApp ? (
            <ScheduleXCalendar
              calendarApp={calendarApp}
              customComponents={calendarCustomComponents}
            />
          ) : null}
        </Box>
        <Dialog
          open={Boolean(selectedCalendarEvent)}
          onClose={() => {
            if (!deleteCalendarMutation.isLoading) {
              setSelectedCalendarEvent(null);
            }
          }}
          fullWidth
          maxWidth="xs">
          <DialogTitle>{selectedCalendarEvent?.title || 'รายละเอียดกิจกรรม'}</DialogTitle>
          <DialogContent>
            <Stack spacing={1.5} sx={{ pt: 0.5 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  วันเวลาเริ่ม
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatCalendarDialogDateTime(selectedCalendarEvent?.start)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  วันเวลาสิ้นสุด
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatCalendarDialogDateTime(selectedCalendarEvent?.end)}
                </Typography>
              </Box>
              {selectedCalendarEvent?.eventType ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    ประเภท
                  </Typography>
                  <Typography variant="body2">{selectedCalendarEvent.eventType}</Typography>
                </Box>
              ) : null}
              {selectedCalendarEvent?.sourceModule === 'PURCHASE_ORDER' ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    เอกสารอ้างอิง
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    PO {selectedCalendarEvent.sourceId || '-'}
                  </Typography>
                  {selectedCalendarEvent.sourceId ? (
                    <Button
                      size="small"
                      sx={{ mt: 0.5, px: 0 }}
                      onClick={() => history.push(`/purchase-order/${selectedCalendarEvent.sourceId}`)}>
                      เปิดรายละเอียด PO
                    </Button>
                  ) : null}
                </Box>
              ) : null}
              {selectedCalendarEvent?.status ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    สถานะ
                  </Typography>
                  <Typography variant="body2">{selectedCalendarEvent.status}</Typography>
                </Box>
              ) : null}
              {selectedCalendarEvent?.location ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    สถานที่
                  </Typography>
                  <Typography variant="body2">{selectedCalendarEvent.location}</Typography>
                </Box>
              ) : null}
              {selectedCalendarEvent?.description ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    รายละเอียด
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedCalendarEvent.description}
                  </Typography>
                </Box>
              ) : null}
              {selectedCalendarEvent?.remark ? (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    หมายเหตุ
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedCalendarEvent.remark}
                  </Typography>
                </Box>
              ) : null}
            </Stack>
          </DialogContent>
          <DialogActions>
            {isPrivateCalendarEvent ? (
              <>
                <Button
                  color="error"
                  startIcon={
                    deleteCalendarMutation.isLoading ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <DeleteOutline />
                    )
                  }
                  onClick={handleDeleteCalendarEvent}
                  disabled={deleteCalendarMutation.isLoading}>
                  ลบ
                </Button>
                <Button
                  startIcon={<Edit />}
                  onClick={handleEditCalendarEvent}
                  disabled={deleteCalendarMutation.isLoading}>
                  แก้ไข
                </Button>
              </>
            ) : null}
            <Button onClick={() => setSelectedCalendarEvent(null)} disabled={deleteCalendarMutation.isLoading}>
              ปิด
            </Button>
          </DialogActions>
        </Dialog>
        <ConfirmDialog
          open={isDeleteCalendarConfirmOpen}
          title="ยืนยันการลบรายการปฏิทิน"
          message={`ต้องการลบรายการปฏิทิน "${selectedCalendarEvent?.title || '-'}" ใช่หรือไม่?`}
          confirmText="ยืนยัน"
          cancelText="ยกเลิก"
          isShowCancelButton={true}
          isShowConfirmButton={true}
          onCancel={() => setIsDeleteCalendarConfirmOpen(false)}
          onConfirm={handleConfirmDeleteCalendarEvent}
        />
        <Dialog
          open={isCalendarDayEventsDialogOpen}
          onClose={() => {
            setIsCalendarDayEventsDialogOpen(false);
            setSelectedCalendarDay(null);
          }}
          fullWidth
          maxWidth="sm">
          <DialogTitle>
            {selectedCalendarDay ? `รายการกิจกรรมวันที่ ${selectedCalendarDay.toString()}` : 'รายการกิจกรรม'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={1.25} sx={{ pt: 0.5 }}>
              {selectedCalendarDayEvents.length > 0 ? (
                selectedCalendarDayEvents.map((calendarEvent) => (
                  <Button
                    key={calendarEvent.id}
                    variant="outlined"
                    onClick={() => {
                      const resolvedCalendarEventId =
                        typeof calendarEvent.calendarEventId === 'number' &&
                        Number.isFinite(calendarEvent.calendarEventId)
                          ? calendarEvent.calendarEventId
                          : typeof calendarEvent.id === 'string' || typeof calendarEvent.id === 'number'
                            ? Number(String(calendarEvent.id).split('-')[0])
                            : undefined;
                      const sourceCalendarEvent = calendarEventsData.find(
                        (item) => item.id === resolvedCalendarEventId
                      );

                      setSelectedCalendarEvent({
                        id: Number.isFinite(resolvedCalendarEventId) ? resolvedCalendarEventId : undefined,
                        title: calendarEvent.title,
                        description: calendarEvent.description,
                        location: calendarEvent.location,
                        start: calendarEvent.start as CalendarDialogEvent['start'],
                        end: calendarEvent.end as CalendarDialogEvent['end'],
                        eventType: calendarEvent.eventType,
                        status: calendarEvent.status,
                        remark: calendarEvent.remark,
                        rawStart: sourceCalendarEvent?.start,
                        rawEnd: sourceCalendarEvent?.end,
                        allDay: sourceCalendarEvent?.allDay
                      });
                      setIsCalendarDayEventsDialogOpen(false);
                      setSelectedCalendarDay(null);
                    }}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      borderRadius: 2,
                      py: 1.25,
                      px: 1.5
                    }}>
                    <Stack spacing={0.25} sx={{ width: '100%' }}>
                      <Typography variant="body2" fontWeight={700}>
                        {calendarEvent.title || '-'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatCalendarDialogDateTime(calendarEvent.start)} -{' '}
                        {formatCalendarDialogDateTime(calendarEvent.end)}
                      </Typography>
                    </Stack>
                  </Button>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  ไม่พบรายการในวันนี้
                </Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setIsCalendarDayEventsDialogOpen(false);
                setSelectedCalendarDay(null);
              }}>
              ปิด
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={isCreateCalendarDialogOpen}
          onClose={() => {
            if (!isSavingCalendarEvent) {
              setIsCreateCalendarDialogOpen(false);
              setEditingCalendarEventId(null);
            }
          }}
          fullWidth
          maxWidth="sm">
          <DialogTitle>{editingCalendarEventId ? 'แก้ไขรายการปฏิทิน' : 'เพิ่มรายการปฏิทิน'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                label="หัวข้อ"
                value={createCalendarForm.title}
                onChange={(event) =>
                  setCreateCalendarForm((prev) => ({
                    ...prev,
                    title: event.target.value
                  }))
                }
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="รายละเอียด"
                value={createCalendarForm.description || ''}
                onChange={(event) =>
                  setCreateCalendarForm((prev) => ({
                    ...prev,
                    description: event.target.value
                  }))
                }
                fullWidth
                multiline
                minRows={3}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="วันเวลาเริ่ม"
                type="datetime-local"
                value={dayjs(createCalendarForm.start).format('YYYY-MM-DDTHH:mm')}
                onChange={(event) =>
                  setCreateCalendarForm((prev) => ({
                    ...prev,
                    start: dayjs(event.target.value).toISOString()
                  }))
                }
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="วันเวลาสิ้นสุด"
                type="datetime-local"
                value={dayjs(createCalendarForm.end).format('YYYY-MM-DDTHH:mm')}
                onChange={(event) =>
                  setCreateCalendarForm((prev) => ({
                    ...prev,
                    end: dayjs(event.target.value).toISOString()
                  }))
                }
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(createCalendarForm.allDay)}
                    onChange={(event) => {
                      const checked = event.target.checked;

                      setCreateCalendarForm((prev) => {
                        if (!checked) {
                          return {
                            ...prev,
                            allDay: false
                          };
                        }

                        const startDate = dayjs(prev.start);
                        const endDate = dayjs(prev.end);

                        return {
                          ...prev,
                          allDay: true,
                          start: startDate.hour(0).minute(0).second(0).millisecond(0).toISOString(),
                          end: endDate.hour(23).minute(59).second(0).millisecond(0).toISOString()
                        };
                      });
                    }}
                  />
                }
                label="ทั้งวัน"
              />
              <TextField
                label="หมายเหตุ"
                value={createCalendarForm.remark || ''}
                onChange={(event) =>
                  setCreateCalendarForm((prev) => ({
                    ...prev,
                    remark: event.target.value
                  }))
                }
                fullWidth
                multiline
                minRows={2}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              className="btn-crimson-red"
              variant="contained"
              onClick={() => {
                setIsCreateCalendarDialogOpen(false);
                setEditingCalendarEventId(null);
              }}
              disabled={isSavingCalendarEvent}>
              ยกเลิก
            </Button>
            <Button
              variant="contained"
              onClick={handleCreateCalendarEvent}
              disabled={isSavingCalendarEvent || !createCalendarForm.title?.trim()}
              startIcon={
                isSavingCalendarEvent ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  editingCalendarEventId ? <Edit /> : <Add />
                )
              }>
              {editingCalendarEventId ? 'บันทึกการแก้ไข' : 'บันทึกรายการ'}
            </Button>
          </DialogActions>
        </Dialog>
      </Grid>
    </Grid>
  );
}
