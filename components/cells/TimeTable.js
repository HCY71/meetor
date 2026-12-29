import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box,
  Center,
  Text,
  Grid,
  GridItem,
  VStack,
  HStack,
  Popover,
  Portal,
  usePopover,
} from "@chakra-ui/react";
import { useColorMode } from "@/components/ColorMode";
import {
  displayTime,
  displayDay,
  formatEventDate,
  getFullDateAndTime,
  adjustDatesToLocal,
  adjustDaysToLocal,
  combineDateAndTime,
  combineDaysAndTime,
  translateDay,
  reorderSunDay,
  getUTCOffsetDifference,
  getLocalRange,
  getTimesFromRange,
  convertDaysToIndex,
} from "@/public/utils/timeFormat";
import CustomTag from "../atoms/CustomTag";
import ExportMenu from "./ExportMenu";
import GroupTimeSummary from "./GroupTimeSummary";


import useSupabase from "@/hooks/useSupabase";
import useScrollFade, { FADE_LENGTH } from "@/hooks/useScrollFade";
import useDragScroll from "@/hooks/useDragScroll";
import { useParams } from "next/navigation";
import { useConfigs } from "@/context/ConfigsContext";
import { useLang } from "@/context/LangContext";
import { useEvent } from "@/context/EventContext";
import { useTimezone } from "@/context/TimezoneContext";
import { downloadObjectAsJson, downloadRowsAsCsv } from "@/lib/download";

import { addMinutes } from "date-fns";
import { tz } from "@date-fns/tz";
import { toast } from "react-hot-toast";

const buildLocalTimes = (event, timezone, weekStartsOn) => {
  const timezoneDifference = getUTCOffsetDifference(event.timezone, timezone);
  const localTimezoneOffset = getUTCOffsetDifference("UTC", timezone);
  const { localRange, dayChangeIndex, isRangeRearranged } = getLocalRange(
    event.range,
    timezoneDifference,
  );

  let dates = event.dates;
  let days = event.days;
  let times = [];
  let dataWithTime = [];

  if (
    event.timezone !== timezone &&
    dayChangeIndex !== 0 &&
    !event.allDay
  ) {
    const adjustedRangeTimes = getTimesFromRange(localRange);

    if (isRangeRearranged) {
      times = getTimesFromRange([0, 24]);
      adjustedRangeTimes.shift();
      adjustedRangeTimes.pop();
      adjustedRangeTimes.pop();
      times = times.filter((time) => !adjustedRangeTimes.includes(time));
    } else {
      times = adjustedRangeTimes;
    }

    if (event.type === "dates") {
      dates = adjustDatesToLocal(
        event.dates,
        dayChangeIndex,
        isRangeRearranged,
      );
      dataWithTime = times.flatMap((time, rowIndex) =>
        dates.map((date, columnIndex) => ({
          rowIndex,
          columnIndex,
          data: combineDateAndTime(
            date,
            time,
            timezone,
            event.allDay,
            localTimezoneOffset,
          ),
        })),
      );
    } else {
      const hasLegacyDays = isNaN(parseInt(event.days[0]));
      const normalizedDays = hasLegacyDays
        ? event.days.map((day) => convertDaysToIndex(day))
        : event.days;

      days = reorderSunDay(
        adjustDaysToLocal(
          normalizedDays,
          dayChangeIndex,
          isRangeRearranged,
        ),
        weekStartsOn,
      );
      dataWithTime = times.flatMap((time, rowIndex) =>
        days.map((day, columnIndex) => ({
          rowIndex,
          columnIndex,
          data: combineDaysAndTime(
            day,
            time,
            timezone,
            event.allDay,
            localTimezoneOffset,
          ),
        })),
      );
    }
  } else {
    times = getTimesFromRange(localRange, event.allDay);

    if (event.type === "dates") {
      dataWithTime = times.flatMap((time, rowIndex) =>
        event.dates.map((date, columnIndex) => ({
          rowIndex,
          columnIndex,
          data: combineDateAndTime(
            date,
            time,
            timezone,
            event.allDay,
            localTimezoneOffset,
          ),
        })),
      );
    } else {
      const hasLegacyDays = isNaN(parseInt(event.days[0]));
      days = hasLegacyDays
        ? event.days
            .map((day) => convertDaysToIndex(day))
            .sort((firstDay, secondDay) => firstDay - secondDay)
        : event.days;
      days = reorderSunDay(days, weekStartsOn);
      dataWithTime = times.flatMap((time, rowIndex) =>
        days.map((day, columnIndex) => ({
          rowIndex,
          columnIndex,
          data: combineDaysAndTime(
            day,
            time,
            timezone,
            event.allDay,
            localTimezoneOffset,
          ),
        })),
      );
    }
  }

  return {
    dates,
    days,
    range: localRange,
    times,
    dataWithTime: event.allDay
      ? dataWithTime
      : dataWithTime.filter((cell) => cell.rowIndex < times.length - 1),
  };
};

const buildSelectableTimeSet = (event) => {
  if (event.allDay && event.type === "dates") {
    return new Set(event.dates.map((date) => new Date(date).toISOString()));
  }

  if (event.allDay) {
    return new Set(
      event.days.map((day) => {
        return isNaN(parseInt(day)) ? convertDaysToIndex(day) : day;
      }),
    );
  }

  const eventTimezoneOffset = getUTCOffsetDifference("UTC", event.timezone);
  // A slot is named after its start, so the event's end time is not a slot
  const eventTimes = getTimesFromRange(event.range).slice(0, -1);
  const selectableTimes = eventTimes.flatMap((time) => {
    if (event.type === "dates") {
      return event.dates.map((date) =>
        combineDateAndTime(
          date,
          time,
          event.timezone,
          false,
          eventTimezoneOffset,
        ),
      );
    }

    return event.days.map((day) =>
      combineDaysAndTime(
        day,
        time,
        event.timezone,
        false,
        eventTimezoneOffset,
      ),
    );
  });

  return new Set(selectableTimes);
};

const parseLegacyDateData = (date, event, timezone) => {
  if (typeof date !== "string" && typeof date !== "number") return undefined;

  const shortOffset = /([+-]\d{1,2}(?:\.\d+)?)$/;
  let normalizedDate = new Date(date);

  if (typeof date === "string") {
    if (event.allDay && !date.includes("Z")) {
      if (shortOffset.test(date)) return undefined;

      const timezoneDifference = getUTCOffsetDifference("UTC", timezone);
      normalizedDate = addMinutes(normalizedDate, timezoneDifference * 60);
    } else if (Number.isNaN(normalizedDate.getTime())) {
      const [dateTime, offset] = date.split(shortOffset);
      if (!offset) return undefined;

      const legacyDate = new Date(dateTime);
      if (Number.isNaN(legacyDate.getTime())) return undefined;

      normalizedDate = addMinutes(legacyDate, Math.abs(Number(offset)) * 60, {
        in: tz(timezone),
      });
    }
  }

  const timestamp = normalizedDate.getTime();
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString();
};

const parseLegacyDayData = (dayAndTime, event) => {
  if (typeof dayAndTime !== "string" && !Number.isFinite(dayAndTime)) {
    return undefined;
  }

  if (!Number.isNaN(parseInt(dayAndTime, 10))) return dayAndTime;

  const [day, time] = dayAndTime.split("-");
  const dayIndex = convertDaysToIndex(event.allDay ? dayAndTime : day);
  if (dayIndex < 0) return undefined;
  if (event.allDay) return dayIndex;
  if (!time?.trim() || !Number.isFinite(Number(time))) return undefined;

  const timezoneDifference = getUTCOffsetDifference("UTC", event.timezone);
  const utcTime = Number(time) - timezoneDifference;

  if (utcTime < 0) return `${(dayIndex + 6) % 7}-${utcTime + 24}`;
  if (utcTime >= 24) return `${(dayIndex + 1) % 7}-${utcTime - 24}`;
  return `${dayIndex}-${utcTime}`;
};

const moveSlotOneDayBack = (slot) => {
  const [day, time] = slot.split("-");
  return `${(Number(day) + 6) % 7}-${time}`;
};

// Before answers carried hasUTCDays, browsers behind UTC, such as any in the
// Americas, saved every weekly slot one day late.
const isSavedOneDayLate = (response, slots, selectableTimeSet) => {
  const fittingSlots = slots.filter((slot) => selectableTimeSet.has(slot));
  const fittingSlotsOneDayBack = slots.filter((slot) =>
    selectableTimeSet.has(moveSlotOneDayBack(slot)),
  );

  if (fittingSlots.length !== fittingSlotsOneDayBack.length) {
    return fittingSlotsOneDayBack.length > fittingSlots.length;
  }

  // The event has both days, so only the timezone of the answer can tell
  return getUTCOffsetDifference("UTC", response.timezone) < 0;
};

const getAnsweredSlots = (response, event, timezone, selectableTimeSet) => {
  if (!Array.isArray(response?.time)) return [];

  const slots = response.time
    .map((time) => {
      return event.type === "dates"
        ? parseLegacyDateData(time, event, timezone)
        : parseLegacyDayData(time, event);
    })
    .filter((slot) => slot !== undefined);

  const hasWeeklyHours = event.type === "days" && !event.allDay;
  if (!hasWeeklyHours || response.hasUTCDays) return slots;

  return isSavedOneDayLate(response, slots, selectableTimeSet)
    ? slots.map(moveSlotOneDayBack)
    : slots;
};

const buildSelectionPreview = (dragSelection, cellMatrix) => {
  if (!dragSelection) return null;

  const nextSelection = new Set(dragSelection.baseSelection);
  const minimumRow = Math.min(
    dragSelection.start.rowIndex,
    dragSelection.end.rowIndex,
  );
  const maximumRow = Math.max(
    dragSelection.start.rowIndex,
    dragSelection.end.rowIndex,
  );
  const minimumColumn = Math.min(
    dragSelection.start.columnIndex,
    dragSelection.end.columnIndex,
  );
  const maximumColumn = Math.max(
    dragSelection.start.columnIndex,
    dragSelection.end.columnIndex,
  );

  for (let rowIndex = minimumRow; rowIndex <= maximumRow; rowIndex += 1) {
    for (
      let columnIndex = minimumColumn;
      columnIndex <= maximumColumn;
      columnIndex += 1
    ) {
      const cell = cellMatrix[rowIndex]?.[columnIndex];
      if (!cell) continue;

      if (dragSelection.mode === "add" && cell.isSelectable) {
        nextSelection.add(cell.id);
      } else if (dragSelection.mode === "remove") {
        nextSelection.delete(cell.id);
      }
    }
  }

  return nextSelection;
};

const areSetsEqual = (firstSet, secondSet) => {
  if (firstSet.size !== secondSet.size) return false;

  for (const entry of firstSet) {
    if (!secondSet.has(entry)) return false;
  }

  return true;
};

const getCellElement = (target, gridElement) => {
  if (!(target instanceof Element)) return null;

  const cellElement = target.closest("[data-time-cell]");
  if (!cellElement || !gridElement.contains(cellElement)) return null;
  return cellElement;
};

const getCellElementFromPoint = (pointerEvent, gridElement) => {
  const target = document.elementFromPoint(
    pointerEvent.clientX,
    pointerEvent.clientY,
  );
  return getCellElement(target, gridElement);
};

const getCellCoordinates = (cellElement) => ({
  id: cellElement.dataset.timeCell,
  rowIndex: Number(cellElement.dataset.timeRow),
  columnIndex: Number(cellElement.dataset.timeColumn),
  isSelectable: cellElement.dataset.isSelectable === "true",
});

// position of a cell relative to the grid, used to anchor the group popover
// without turning the cell itself into a popover trigger (which remounts it)
const getCellOffsetWithinGrid = (cellElement, gridElement) => {
  const gridRect = gridElement.getBoundingClientRect();
  const cellRect = cellElement.getBoundingClientRect();
  return {
    left: cellRect.left - gridRect.left,
    top: cellRect.top - gridRect.top,
    width: cellRect.width,
    height: cellRect.height,
  };
};

// Use five visible steps for non-empty cells, preserving the minimum and
// full-availability colours. Empty cells stay transparent.
const getAvailabilityColor = (step, isDarkMode) => {
  if (step === 0) return "transparent";
  const intensity = (step - 1) / 4;
  if (isDarkMode) {
    return `hsl(47, 81%, ${26 + 35 * intensity}%)`;
  }
  return `hsl(51, 89%, ${88 - 21 * intensity}%)`;
};

const groupCellFocusStyles = {
  "&[data-slot-highlighted], &:focus-visible": {
    position: "relative",
    outline: "2px solid transparent",
    outlineOffset: "-4px",
    _after: {
      content: '""',
      position: "absolute",
      inset: "3px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "border.slotFocus",
      borderRadius: "sm",
      boxShadow: "0 0 0 1px var(--chakra-colors-border-slot-focus-rim)",
      pointerEvents: "none",
    },
    "@media (forced-colors: active)": {
      outlineColor: "Highlight",
      _after: { display: "none" },
    },
  },
  "&[data-slot-highlighted]::after": { borderWidth: "2px" },
};

const SAVE_TOAST_ID = "save-answer";

const SaveErrorMessage = ({ text, retryLabel, onRetry }) => (
  <HStack gap="3">
    <span>{text}</span>
    <Box
      as="button"
      type="button"
      onClick={onRetry}
      fontWeight="semibold"
      textDecoration="underline"
      textUnderlineOffset="3px"
      cursor="pointer"
      minH="6"
      flexShrink={0}
      _hover={{ textDecorationThickness: "2px" }}
      focusVisibleRing="outside"
      focusRingColor="currentColor"
    >
      {retryLabel}
    </Box>
  </HStack>
);

const TimeTable = ({ readOnly, user, onShowGroup }) => {
  const event = useEvent();
  const { eventId } = useParams();
  const { POST_USER_TIME, subscribeToEventUsers } = useSupabase();
  const [responses, setResponses] = useState(event.users);
  const { timezone: chosenTimezone, updateTimezone } = useTimezone();
  // An all-day event has no hours to convert, so it always stays in its own timezone
  const timezone = event.allDay ? event.timezone : chosenTimezone;
  const { configs } = useConfigs();
  const { context } = useLang();
  const { colorMode } = useColorMode();

  const [selectedTime, setSelectedTime] = useState(() => new Set());
  const selectedTimeRef = useRef(selectedTime);
  const timezoneRef = useRef(timezone);
  const updateTimezoneRef = useRef(updateTimezone);
  const [dragSelection, setDragSelection] = useState(null);
  const dragSelectionRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const capturedGridRef = useRef(null);
  const dragAnimationFrameRef = useRef(null);
  const [activeGroupCellId, setActiveGroupCellId] = useState(null);
  const [groupAnchorRect, setGroupAnchorRect] = useState(null);
  const [focusedCellId, setFocusedCellId] = useState(null);
  const [highlightedSlotId, setHighlightedSlotId] = useState(null);
  const gridRef = useRef(null);
  const scrollerRef = useRef(null);
  const scrollFade = useScrollFade(scrollerRef);
  const dragScroll = useDragScroll(scrollerRef, () => setActiveGroupCellId(null));
  const summaryHeadingRef = useRef(null);
  const summaryId = useId();
  const tableText = context.global.timeTable;
  const users = useMemo(() => {
    if (!Array.isArray(responses)) return null;
    return responses.filter((response) =>
      typeof response?.user === "string" || Number.isFinite(response?.user),
    );
  }, [responses]);
  const savedResponse = useMemo(() => {
    if (!user || !Array.isArray(event.users)) return undefined;
    return event.users.find((response) => response?.user === user);
  }, [event.users, user]);
  const participantCount = users?.length ?? 0;
  const isDarkMode = colorMode === "dark";

  timezoneRef.current = timezone;
  updateTimezoneRef.current = updateTimezone;

  const localTimes = useMemo(
    () => buildLocalTimes(event, timezone, configs.weekStartsOn),
    [event, timezone, configs.weekStartsOn],
  );

  const selectableTimeSet = useMemo(
    () => buildSelectableTimeSet(event),
    [event],
  );

  const gridCells = useMemo(() => {
    return localTimes.dataWithTime.map((timeCell) => {
      const day = event.type === "dates"
        ? localTimes.dates[timeCell.columnIndex]
        : localTimes.days[timeCell.columnIndex];
      const dateLabel = getFullDateAndTime(day, event.type, configs.lang);
      const cellLabel = event.allDay
        ? dateLabel
        : `${dateLabel}${tableText.at}${displayTime(
            localTimes.times[timeCell.rowIndex],
            configs.usePM,
          )}`;

      return {
        id: timeCell.data,
        rowIndex: timeCell.rowIndex,
        columnIndex: timeCell.columnIndex,
        isSelectable: selectableTimeSet.has(timeCell.data),
        label: cellLabel,
      };
    });
  }, [
    configs.lang,
    configs.usePM,
    tableText.at,
    event.allDay,
    event.type,
    localTimes,
    selectableTimeSet,
  ]);

  const cellMatrix = useMemo(() => {
    const matrix = [];
    gridCells.forEach((cell) => {
      if (!matrix[cell.rowIndex]) matrix[cell.rowIndex] = [];
      matrix[cell.rowIndex][cell.columnIndex] = cell;
    });
    return matrix;
  }, [gridCells]);

  const cellById = useMemo(() => {
    return new Map(gridCells.map((cell) => [cell.id, cell]));
  }, [gridCells]);

  const groupTime = useMemo(() => {
    const availabilityByTime = {};

    users?.forEach((eventUser) => {
      const answeredSlots = getAnsweredSlots(eventUser, event, timezone, selectableTimeSet);
      const countedSlots = new Set();
      answeredSlots.forEach((slot) => {
        const slotId = String(slot);
        if (countedSlots.has(slotId)) return;
        countedSlots.add(slotId);
        if (availabilityByTime[slotId]) {
          availabilityByTime[slotId].push(eventUser.user);
        } else {
          availabilityByTime[slotId] = [eventUser.user];
        }
      });
    });

    return availabilityByTime;
  }, [event, selectableTimeSet, timezone, users]);

  const bestSlots = useMemo(() => {
    if (participantCount === 0) return [];

    return gridCells
      .filter((cell) => cell.isSelectable && groupTime[cell.id]?.length > 0)
      .sort(
        (first, second) =>
          groupTime[second.id].length - groupTime[first.id].length ||
          first.columnIndex - second.columnIndex ||
          first.rowIndex - second.rowIndex,
      )
      .slice(0, 3)
      .map((cell) => {
        const date = localTimes.dates?.[cell.columnIndex];
        const day = date
          ? `${formatEventDate(date, "MM/dd")} ${displayDay(date, configs.lang)}`
          : getFullDateAndTime(localTimes.days[cell.columnIndex], event.type, configs.lang);
        const start = localTimes.times[cell.rowIndex];
        const time = event.allDay
          ? context.home.input.switch
          : `${displayTime(start, configs.usePM)}–${displayTime((start + 0.5) % 24, configs.usePM)}`;

        return { cell, day, time, count: groupTime[cell.id].length };
      });
  }, [
    configs.lang, configs.usePM, context.home.input.switch, event.allDay,
    event.type, gridCells, groupTime, localTimes, participantCount,
  ]);

  const jumpToSlot = (cell) => {
    const target = gridRef.current?.querySelector(
      `[data-time-row="${cell.rowIndex}"][data-time-column="${cell.columnIndex}"]`,
    );
    if (!target) return;

    onShowGroup();
    setActiveGroupCellId(null);
    setHighlightedSlotId(cell.id);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center", inline: "center" });
  };

  const jumpToSummary = () => {
    summaryHeadingRef.current?.focus({ preventScroll: true });
    summaryHeadingRef.current?.scrollIntoView({ block: "center" });
  };

  const previewSelection = useMemo(() => {
    return buildSelectionPreview(dragSelection, cellMatrix) ?? selectedTime;
  }, [cellMatrix, dragSelection, selectedTime]);

  const activeGroupCell = readOnly && activeGroupCellId
    ? cellById.get(activeGroupCellId)
    : null;
  const activeGroupAvailability = activeGroupCell
    ? groupTime[activeGroupCell.id]
    : null;

  // The group tooltip follows the pointer by moving its anchor's left and top.
  // v3's popover repositions on scroll and resize but not on that kind of
  // move, so it is nudged once the anchor has been committed to the new cell.
  // Its API object is rebuilt every render, so the latest one is kept in a
  // ref, synced in an effect declared first so it runs before the nudge.
  const groupPopover = usePopover({
    open: Boolean(activeGroupCell),
    onOpenChange: (details) => {
      if (!details.open) setActiveGroupCellId(null);
    },
    autoFocus: false,
    // v3 spaces the popover gutter plus half the arrow away from its anchor.
    // With v2's 8px arrow, a 4px gutter keeps v2's 8px gap.
    positioning: { overflowPadding: 8, gutter: 4 },
  });
  const groupPopoverRef = useRef(groupPopover);
  useEffect(() => {
    groupPopoverRef.current = groupPopover;
  });
  useEffect(() => {
    if (!activeGroupCellId) return;
    groupPopoverRef.current.reposition();
  }, [activeGroupCellId, groupAnchorRect]);

  useEffect(() => {
    const nextSelection = new Set(
      getAnsweredSlots(savedResponse, event, timezoneRef.current, selectableTimeSet),
    );
    selectedTimeRef.current = nextSelection;
    setSelectedTime(nextSelection);
  }, [event, user, savedResponse, selectableTimeSet]);

  useEffect(() => {
    if (event.allDay) return;

    const savedTimezone = savedResponse?.timezone;
    if (savedTimezone) updateTimezoneRef.current(savedTimezone);
  }, [event.allDay, savedResponse]);

  useEffect(() => subscribeToEventUsers(eventId, setResponses), [subscribeToEventUsers, eventId]);

  // The message about an unsaved answer stays until it is saved or the page is left
  useEffect(() => () => toast.dismiss(SAVE_TOAST_ID), []);

  useEffect(() => {
    if (!readOnly) setActiveGroupCellId(null);
  }, [readOnly]);

  // close the group tooltip when tapping anywhere outside a time cell (mobile)
  useEffect(() => {
    if (!readOnly || !activeGroupCellId) return undefined;

    const handleOutsidePointer = (pointerEvent) => {
      const isOnCell =
        pointerEvent.target instanceof Element &&
        pointerEvent.target.closest("[data-time-cell]");
      if (!isOnCell) setActiveGroupCellId(null);
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [readOnly, activeGroupCellId]);

  const persistSelection = useCallback(
    (nextSelection) => {
      if (!user) return;

      const saveAnswer = async (selection) => {
        const answer = { user, time: [...selection], timezone };
        // Marks the answer as one that isSavedOneDayLate does not have to correct
        if (event.type === "days") answer.hasUTCDays = true;

        try {
          await POST_USER_TIME(eventId, answer);
          toast.dismiss(SAVE_TOAST_ID);
        } catch {
          toast.error(
            <SaveErrorMessage
              text={context.global.toast.saveError}
              retryLabel={context.event.loadError.retry}
              onRetry={() => {
                toast.loading(context.global.toast.loading, { id: SAVE_TOAST_ID });
                saveAnswer(selectedTimeRef.current);
              }}
            />,
            { id: SAVE_TOAST_ID, duration: Infinity },
          );
        }
      };

      void saveAnswer(nextSelection);
    },
    [POST_USER_TIME, context, event.type, eventId, timezone, user],
  );

  const commitSelection = useCallback(
    (nextSelection, previousSelection) => {
      selectedTimeRef.current = nextSelection;
      setSelectedTime(nextSelection);

      if (!areSetsEqual(nextSelection, previousSelection)) {
        persistSelection(nextSelection);
      }
    },
    [persistSelection],
  );

  const cancelScheduledDragRender = useCallback(() => {
    if (dragAnimationFrameRef.current === null) return;
    cancelAnimationFrame(dragAnimationFrameRef.current);
    dragAnimationFrameRef.current = null;
  }, []);

  const clearDrag = useCallback(() => {
    cancelScheduledDragRender();
    dragSelectionRef.current = null;
    activePointerIdRef.current = null;
    capturedGridRef.current = null;
    setDragSelection(null);
  }, [cancelScheduledDragRender]);

  const cancelDrag = useCallback(() => {
    const capturedGrid = capturedGridRef.current;
    const activePointerId = activePointerIdRef.current;

    if (
      capturedGrid &&
      activePointerId !== null &&
      capturedGrid.hasPointerCapture(activePointerId)
    ) {
      capturedGrid.releasePointerCapture(activePointerId);
    }

    clearDrag();
  }, [clearDrag]);

  useEffect(() => {
    if (readOnly && activePointerIdRef.current !== null) cancelDrag();
  }, [cancelDrag, readOnly]);

  useEffect(() => {
    window.addEventListener("blur", cancelDrag);

    return () => {
      window.removeEventListener("blur", cancelDrag);
      cancelScheduledDragRender();

      const capturedGrid = capturedGridRef.current;
      const activePointerId = activePointerIdRef.current;
      if (
        capturedGrid &&
        activePointerId !== null &&
        capturedGrid.hasPointerCapture(activePointerId)
      ) {
        capturedGrid.releasePointerCapture(activePointerId);
      }
    };
  }, [cancelDrag, cancelScheduledDragRender]);

  const explainOutsideRange = useCallback(() => {
    toast(context.global.toast.outsideRange, { id: "outside-range", icon: "😵‍💫" });
  }, [context]);

  const handlePointerDown = useCallback(
    (pointerEvent) => {
      if (readOnly || pointerEvent.button !== 0) return;
      if (activePointerIdRef.current !== null) return;

      const gridElement = pointerEvent.currentTarget;
      const cellElement = getCellElement(pointerEvent.target, gridElement);
      if (!cellElement) return;

      const cell = getCellCoordinates(cellElement);
      if (!cell.isSelectable) {
        explainOutsideRange();
        return;
      }

      pointerEvent.preventDefault();
      cellElement.focus({ preventScroll: true });
      gridElement.setPointerCapture(pointerEvent.pointerId);
      activePointerIdRef.current = pointerEvent.pointerId;
      capturedGridRef.current = gridElement;

      const baseSelection = new Set(selectedTimeRef.current);
      const nextDragSelection = {
        mode: baseSelection.has(cell.id) ? "remove" : "add",
        baseSelection,
        start: cell,
        end: cell,
      };
      dragSelectionRef.current = nextDragSelection;
      setDragSelection(nextDragSelection);
      setFocusedCellId(cell.id);
    },
    [explainOutsideRange, readOnly],
  );

  const handlePointerMove = useCallback((pointerEvent) => {
    if (pointerEvent.pointerId !== activePointerIdRef.current) return;
    const currentDragSelection = dragSelectionRef.current;
    if (!currentDragSelection) return;

    const cellElement = getCellElementFromPoint(
      pointerEvent,
      pointerEvent.currentTarget,
    );
    if (!cellElement) return;

    const nextEndCell = getCellCoordinates(cellElement);
    if (!nextEndCell.isSelectable) return;
    if (
      currentDragSelection.end.rowIndex === nextEndCell.rowIndex &&
      currentDragSelection.end.columnIndex === nextEndCell.columnIndex
    ) {
      return;
    }

    const nextDragSelection = {
      ...currentDragSelection,
      end: nextEndCell,
    };
    dragSelectionRef.current = nextDragSelection;

    if (dragAnimationFrameRef.current !== null) return;
    dragAnimationFrameRef.current = requestAnimationFrame(() => {
      dragAnimationFrameRef.current = null;
      setDragSelection(dragSelectionRef.current);
    });
  }, []);

  const handlePointerUp = useCallback(
    (pointerEvent) => {
      if (pointerEvent.pointerId !== activePointerIdRef.current) return;
      const completedDragSelection = dragSelectionRef.current;
      if (!completedDragSelection) return;

      const finalSelection = buildSelectionPreview(
        completedDragSelection,
        cellMatrix,
      );
      commitSelection(finalSelection, completedDragSelection.baseSelection);

      if (
        pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)
      ) {
        pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId);
      }
      clearDrag();
    },
    [cellMatrix, clearDrag, commitSelection],
  );

  const handlePointerCancel = useCallback(
    (pointerEvent) => {
      if (pointerEvent.pointerId !== activePointerIdRef.current) return;
      cancelDrag();
    },
    [cancelDrag],
  );

  const handleLostPointerCapture = useCallback(() => {
    if (activePointerIdRef.current === null) return;
    clearDrag();
  }, [clearDrag]);

  const moveKeyboardFocus = useCallback(
    (keyboardEvent, currentCell, rowChange, columnChange) => {
      const nextRowIndex = currentCell.rowIndex + rowChange;
      const nextColumnIndex = currentCell.columnIndex + columnChange;
      const nextCellElement = keyboardEvent.currentTarget.querySelector(
        `[data-time-row="${nextRowIndex}"][data-time-column="${nextColumnIndex}"]`,
      );
      nextCellElement?.focus();
    },
    [],
  );

  const handleGridKeyDown = useCallback(
    (keyboardEvent) => {
      const cellElement = getCellElement(
        keyboardEvent.target,
        keyboardEvent.currentTarget,
      );
      if (!cellElement) return;

      const currentCell = getCellCoordinates(cellElement);
      const directionByKey = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const direction = directionByKey[keyboardEvent.key];

      if (direction) {
        keyboardEvent.preventDefault();
        moveKeyboardFocus(
          keyboardEvent,
          currentCell,
          direction[0],
          direction[1],
        );
        return;
      }

      if (keyboardEvent.key !== "Enter" && keyboardEvent.key !== " ") return;
      keyboardEvent.preventDefault();

      if (readOnly) {
        setGroupAnchorRect(
          getCellOffsetWithinGrid(cellElement, keyboardEvent.currentTarget),
        );
        setActiveGroupCellId(currentCell.id);
        return;
      }

      if (!currentCell.isSelectable) {
        explainOutsideRange();
        return;
      }
      const previousSelection = selectedTimeRef.current;
      const nextSelection = new Set(previousSelection);
      if (nextSelection.has(currentCell.id)) {
        nextSelection.delete(currentCell.id);
      } else {
        nextSelection.add(currentCell.id);
      }
      commitSelection(nextSelection, previousSelection);
    },
    [commitSelection, explainOutsideRange, moveKeyboardFocus, readOnly],
  );

  const handleGridFocus = useCallback((focusEvent) => {
    const cellElement = getCellElement(
      focusEvent.target,
      focusEvent.currentTarget,
    );
    if (!cellElement) return;
    setFocusedCellId(cellElement.dataset.timeCell);
  }, []);

  const handleGroupPointerOver = useCallback(
    (pointerEvent) => {
      if (!readOnly || pointerEvent.pointerType === "touch") return;
      const cellElement = getCellElement(
        pointerEvent.target,
        pointerEvent.currentTarget,
      );
      if (!cellElement) return;
      setGroupAnchorRect(
        getCellOffsetWithinGrid(cellElement, pointerEvent.currentTarget),
      );
      setActiveGroupCellId(cellElement.dataset.timeCell);
    },
    [readOnly],
  );

  const handleGroupPointerUp = useCallback(
    (pointerEvent) => {
      if (!readOnly || pointerEvent.pointerType !== "touch") return;
      const cellElement = getCellElement(
        pointerEvent.target,
        pointerEvent.currentTarget,
      );
      if (!cellElement) return;

      const nextCellId = cellElement.dataset.timeCell;
      setGroupAnchorRect(
        getCellOffsetWithinGrid(cellElement, pointerEvent.currentTarget),
      );
      setActiveGroupCellId((currentCellId) => {
        return currentCellId === nextCellId ? null : nextCellId;
      });
    },
    [readOnly],
  );

  const handleGroupPointerLeave = useCallback(
    (pointerEvent) => {
      if (!readOnly || pointerEvent.pointerType === "touch") return;
      setActiveGroupCellId(null);
    },
    [readOnly],
  );

  const columnHeaders =
    event.type === "dates"
      ? localTimes.dates.map((date) => (
          <GridItem
            key={date}
            role="columnheader"
            w="100%"
            minW={{ base: "100px" }}
            alignContent="center"
          >
            <Center>{formatEventDate(date, "MM/dd")}</Center>
            <Center>{displayDay(date, configs.lang)}</Center>
          </GridItem>
        ))
      : localTimes.days.map((day) => (
          <GridItem
            key={day}
            role="columnheader"
            alignContent="center"
          >
            <Center>{translateDay(day, configs.lang)}</Center>
          </GridItem>
        ));

  const getExportTimeSlots = () => {
    return gridCells
      .filter((cell) => cell.isSelectable)
      .sort((first, second) =>
        first.columnIndex - second.columnIndex || first.rowIndex - second.rowIndex,
      )
      .map((cell) => {
        const dateOrDay = event.type === "dates"
          ? { date: formatEventDate(localTimes.dates[cell.columnIndex], "yyyy-MM-dd") }
          : { day: getFullDateAndTime(localTimes.days[cell.columnIndex], "days", configs.lang) };
        const start = localTimes.times[cell.rowIndex];
        const available = groupTime[cell.id] ?? [];

        return {
          ...dateOrDay,
          ...(event.allDay
            ? { allDay: true }
            : {
                start: displayTime(start, configs.usePM),
                end: displayTime(start + 0.5, configs.usePM),
              }),
          availableCount: available.length,
          availableParticipants: available,
        };
      });
  };

  const handleExportCsv = () => {
    const rows = getExportTimeSlots().map((slot) => [
      event.name,
      slot.date ?? slot.day,
      slot.allDay ? context.home.input.switch : slot.start,
      slot.end ?? "",
      timezone,
      slot.availableCount,
      users.length,
      slot.availableParticipants.join("; "),
    ]);

    downloadRowsAsCsv([context.event.exportOptions.csvHeaders, ...rows]);
  };

  const handleExportJson = () => {
    downloadObjectAsJson({
      event: {
        id: eventId,
        name: event.name,
        type: event.type === "dates" ? "dates" : "weekly",
        allDay: event.allDay,
        timezone: event.timezone,
      },
      displayTimezone: timezone,
      participantCount: users.length,
      participants: users.map((participant) => participant.user),
      timeSlots: getExportTimeSlots(),
      originalResponses: responses,
    });
  };

  const firstFocusableCell = gridCells.find((cell) => {
    return readOnly || cell.isSelectable;
  })?.id;
  const tabStopId = cellById.get(focusedCellId)?.id ?? firstFocusableCell;
  const columnCount =
    event.type === "dates" ? localTimes.dates.length : localTimes.days.length;
  const rowCount = event.allDay
    ? 1
    : Math.max(0, ...gridCells.map((cell) => cell.rowIndex + 1));

  const grid = (
    <Grid
      ref={gridRef}
      role="grid"
      aria-rowcount={rowCount + 1}
      aria-colcount={columnCount}
      className="time-grid"
      gridTemplateRows={`var(--time-heading-height) repeat(${rowCount}, var(--time-slot-height))`}
      gridTemplateColumns={`repeat(${columnCount}, 1fr)`}
      w="100%"
      minW="max-content"
      h="fit-content"
      pos="relative"
      onPointerDown={readOnly ? dragScroll.handlePointerDown : handlePointerDown}
      onPointerMove={readOnly ? dragScroll.handlePointerMove : handlePointerMove}
      onPointerUp={readOnly ? handleGroupPointerUp : handlePointerUp}
      onPointerCancel={readOnly ? dragScroll.endDrag : handlePointerCancel}
      onLostPointerCapture={readOnly ? dragScroll.endDrag : handleLostPointerCapture}
      onPointerOver={readOnly ? handleGroupPointerOver : undefined}
      onPointerLeave={readOnly ? handleGroupPointerLeave : undefined}
      onFocus={handleGridFocus}
      onKeyDown={handleGridKeyDown}
    >
      {columnHeaders}
      {gridCells.map((cell) => {
        const isSelected = readOnly ? false : previewSelection.has(cell.id);
        const showGroupCount = readOnly && cell.isSelectable && participantCount > 0;
        const availableCount = showGroupCount ? groupTime[cell.id]?.length ?? 0 : 0;
        const step = showGroupCount
          ? Math.ceil(Math.min(availableCount / participantCount, 1) * 5)
          : 0;
        return (
          <TimeCell
            key={cell.id}
            id={cell.id}
            rowIndex={cell.rowIndex}
            columnIndex={cell.columnIndex}
            isSelectable={cell.isSelectable}
            isSelected={isSelected}
            isReadOnly={readOnly}
            visibleCount={
              readOnly && bestSlots.some(({ cell: bestCell }) => bestCell.id === cell.id)
                ? availableCount
                : null
            }
            availabilityTextColor={isDarkMode && step === 1 ? "white" : "black"}
            isHighlighted={readOnly && highlightedSlotId === cell.id}
            label={
              showGroupCount
                ? `${cell.label}, ${tableText.availableCount
                    .replace("{count}", availableCount)
                    .replace("{total}", participantCount)}`
                : cell.label
            }
            tabIndex={tabStopId === cell.id ? 0 : -1}
            backgroundColor={
              readOnly
                ? getAvailabilityColor(step, isDarkMode)
                : isSelected
                  ? "accent"
                  : "transparent"
            }
            opacity={cell.isSelectable ? 1 : 0.1}
            shouldAnimateBackground={readOnly}
          />
        );
      })}
      {readOnly && activeGroupCell && groupAnchorRect && (
        // asChild makes the moving box itself the anchor; without it v3 wraps
        // it in a div that sits at the end of the grid and never moves
        <Popover.Anchor asChild>
          <Box
            pos="absolute"
            left={`${groupAnchorRect.left}px`}
            top={`${groupAnchorRect.top}px`}
            w={`${groupAnchorRect.width}px`}
            h={`${groupAnchorRect.height}px`}
            pointerEvents="none"
            aria-hidden
          />
        </Popover.Anchor>
      )}
    </Grid>
  );

  const table = (
    <VStack
      ref={scrollerRef}
      w="100%"
      className="time-table"
      css={{ maskImage: scrollFade }}
      scrollPaddingInline={FADE_LENGTH}
      cursor={readOnly && scrollFade ? "grab" : undefined}
      _active={readOnly && scrollFade ? { cursor: "grabbing" } : undefined}
      overflowX="auto"
      pos="relative"
      p="0 4px 10px 0px"
      alignItems="flex-start"
    >
      <Popover.RootProvider value={groupPopover} lazyMount unmountOnExit>
        {grid}
        <Portal>
          <GroupPopoverContent
            cell={activeGroupCell}
            whoIsAvailable={activeGroupAvailability}
            users={users}
            context={context}
          />
        </Portal>
      </Popover.RootProvider>
    </VStack>
  );

  return (
    <Center
      fontWeight="bold"
      fontSize="12px"
      fontVariantNumeric="tabular-nums"
      margin="0 auto"
      flexDir="column"
      gap="2"
      alignItems="flex-start"
    >
      <HStack w="100%" minH="6" justify="space-between" gap="2">
        <Text fontWeight="medium" color="ink.muted">
          {participantCount > 0
            ? tableText.responses.replace("{count}", participantCount)
            : tableText.noResponses}
        </Text>
        {bestSlots.length > 0 && (
          <Box
            as="button"
            type="button"
            aria-controls={summaryId}
            onClick={jumpToSummary}
            color="ink.muted"
            fontWeight="medium"
            textDecoration="underline"
            textUnderlineOffset="3px"
            cursor="pointer"
            minH="6"
            _hover={{ color: "ink.primary" }}
            focusVisibleRing="outside"
          >
            {tableText.jumpToBestSlots}
          </Box>
        )}
      </HStack>

      <Box
        pos="relative"
        w="100%"
        css={{
          "--time-heading-height": event.type === "dates" ? "42px" : "26px",
          "--time-slot-height": event.allDay ? "38px" : { base: "28px", md: "30px" },
        }}
      >
        <TimeLabels
          allDayLabel={event.allDay ? context.home.input.switch : null}
          times={localTimes.times}
          usePM={configs.usePM}
        />
        {table}
      </Box>

      {bestSlots.length > 0 ? (
        <GroupTimeSummary
          id={summaryId}
          headingRef={summaryHeadingRef}
          slots={bestSlots}
          participantCount={participantCount}
          highlightedSlotId={highlightedSlotId}
          labels={tableText}
          onJump={jumpToSlot}
        />
      ) : participantCount > 0 && (
        <Text fontWeight="medium" color="ink.muted">
          {tableText.noAvailableSlots}
        </Text>
      )}

      {users && (
        <ExportMenu
          onExportCsv={handleExportCsv}
          onExportJson={handleExportJson}
        />
      )}
    </Center>
  );
};

const TimeLabels = ({ allDayLabel, times, usePM }) => {
  const labels = allDayLabel ? [allDayLabel] : times;
  const rowStep = (index) => `calc(var(--time-heading-height) + var(--time-slot-height) * ${index})`;

  return (
    <Box
      aria-hidden
      pointerEvents="none"
      pos="absolute"
      left={{ base: "0", md: "-48px" }}
      top="0"
      w={{ base: "30px", md: "45px" }}
      zIndex={1}
    >
      {labels.map((time, index) => {
        const hasGap = !allDayLabel && index > 0 && time - times[index - 1] !== 0.5;
        const wholeHour = (time * 2) % 1 === 0 ? time % 1 === 0 : index % 2 === 0;
        if (!allDayLabel && index !== 0 && !wholeHour && !hasGap) return null;

        return (
          <Center
            key={index}
            pos="absolute"
            w="max-content"
            maxW={allDayLabel ? "100%" : undefined}
            left={0}
            right={{ md: 0 }}
            mx={{ md: "auto" }}
            top={rowStep(allDayLabel ? 0.5 : index)}
            transform="translateY(-50%)"
            borderRadius="xs"
            borderWidth={{ base: "1px", md: "0" }}
            borderColor="border.strong"
            bg={{ base: "bg.veil", md: "transparent" }}
            px="0.5"
            textAlign="center"
            lineHeight="short"
          >
            {hasGap && <Box as="span" pos="absolute" bottom="100%" color="ink.muted">|</Box>}
            {allDayLabel || displayTime(time, usePM)}
          </Center>
        );
      })}
    </Box>
  );
};

const GroupPopoverContent = ({ cell, whoIsAvailable, users, context }) => {
  if (!cell) return null;
  const hasResponses = users?.length > 0;

  return (
    <Popover.Positioner pointerEvents="none">
    <Popover.Content
      w="fit-content"
      maxW="min(360px, calc(100vw - 16px))"
      // v3 caps a popover at the viewport space left below its anchor, which
      // cut the tooltip on the last visible row down to its heading; v2 let
      // it run past the fold like any other page content
      maxH="none"
      fontSize="12px"
      lineHeight="normal"
      fontWeight="bold"
      bg="bg.surface"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.strong"
      borderRadius="md"
      boxShadow="lg"
      pointerEvents="none"
      // the arrow reads its fill from this variable
      css={{ "--popover-bg": "var(--chakra-colors-bg-surface)" }}
    >
      <Popover.Arrow css={{ "--arrow-size": "8px" }}>
        {/* match the card border colour so the arrow gets the same outline */}
        <Popover.ArrowTip borderColor="border.strong" />
      </Popover.Arrow>
      <Popover.Header
        px="3"
        py="2"
        fontWeight="semibold"
        borderBottomWidth={hasResponses ? "1px" : "0"}
        borderStyle="solid"
        borderColor="border"
      >
        {hasResponses && (
          <HStack gap={1}>
            <Text fontWeight="bold">
              {whoIsAvailable?.length ?? 0} / {users.length}
            </Text>
            <Text>{context.global.timeTable.available}</Text>
          </HStack>
        )}
        <Text>{cell.label}</Text>
      </Popover.Header>
      {hasResponses && (
        <Popover.Body px="3" py="2">
          <HStack flexWrap="wrap" gap="4px">
            {users.map((eventUser) => (
              <CustomTag
                key={`${eventUser.user}-user-tag`}
                isGhost={!whoIsAvailable?.includes(eventUser.user)}
              >
                {eventUser.user}
              </CustomTag>
            ))}
          </HStack>
        </Popover.Body>
      )}
    </Popover.Content>
    </Popover.Positioner>
  );
};

const TimeCell = memo(
  forwardRef(
    (
      {
        id,
        rowIndex,
        columnIndex,
        isSelectable,
        isSelected,
        isReadOnly,
        visibleCount,
        availabilityTextColor,
        isHighlighted,
        label,
        backgroundColor,
        shouldAnimateBackground,
        ...props
      },
      ref,
    ) => {
      return (
        <GridItem
          ref={ref}
          // editable cells disable touch scrolling so drag-select works;
          // read-only cells stay scrollable so the grid can be panned
          className={isReadOnly ? undefined : "no-touch-action"}
          role="gridcell"
          aria-label={label}
          aria-rowindex={rowIndex + 2}
          aria-colindex={columnIndex + 1}
          aria-selected={isReadOnly ? undefined : isSelected}
          aria-disabled={isSelectable ? undefined : true}
          data-time-cell={id}
          data-time-row={rowIndex}
          data-time-column={columnIndex}
          data-is-selectable={isSelectable ? "true" : "false"}
          data-slot-highlighted={isHighlighted || undefined}
          w="100%"
          minW="100px"
          h="var(--time-slot-height)"
          borderWidth="1px"
          borderStyle="solid"
          borderColor="border.strong"
          p="4px 8px"
          borderRadius="xs"
          backgroundColor={backgroundColor}
          css={isReadOnly ? groupCellFocusStyles : undefined}
          transition={
            shouldAnimateBackground ? "background-color .2s ease" : "none"
          }
          // every other row closes with a dotted rule so the half-hour
          // boundary stays readable without a second border colour
          borderBottomStyle={rowIndex % 2 === 0 ? "dotted" : "solid"}
          borderTopWidth={rowIndex % 2 === 0 ? "1px" : "0"}
          cursor={
            isReadOnly ? "inherit" : isSelectable ? "pointer" : "not-allowed"
          }
          // a cell outside the event's hours is too faint to show its focus ring
          _focusVisible={isSelectable ? undefined : { opacity: 1 }}
          {...props}
        >
          {visibleCount !== null && (
            <Center
              as="span"
              aria-hidden="true"
              h="100%"
              justifyContent="flex-end"
              color={availabilityTextColor}
              fontSize="0.6875rem"
              pointerEvents="none"
            >
              {visibleCount}
            </Center>
          )}
        </GridItem>
      );
    },
  ),
);

TimeCell.displayName = "TimeCell";

export default TimeTable;
