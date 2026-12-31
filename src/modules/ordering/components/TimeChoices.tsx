import { useState } from "react";
import { StyleSheet, View } from "react-native";

import {
  Calendar,
  Chip,
  DropdownField,
  DropdownList,
  useSheetScroll,
} from "@/shared/ui";

import {
  dayText,
  orderDays,
  sameTimeOn,
  timeText,
} from "../models/orderChoice";

type Props = { time: string | null; onChange: (time: string | null) => void };

/** As soon as possible, or a day from the calendar and a time from the list. */
export function TimeChoices({ time, onChange }: Props) {
  // Made once, so the times don't move while the customer is choosing.
  const [now] = useState(() => new Date());
  const [days] = useState(() => orderDays(now));
  const [open, setOpen] = useState<"date" | "time" | null>(null);
  const scrollToEnd = useSheetScroll();

  const chosen = time ? new Date(time) : null;
  const findDay = (date: Date) =>
    days.find((day) => day.date.toDateString() === date.toDateString()) ??
    days[0];

  const change = (next: string | null) => {
    setOpen(null);
    onChange(next);
  };

  return (
    <>
      <View style={styles.row}>
        <Chip
          title="As soon as possible"
          selected={!chosen}
          onPress={() => change(null)}
        />
        <Chip
          title="Later"
          selected={chosen !== null}
          onPress={() => !chosen && change(days[0].times[0])}
        />
      </View>
      {chosen && (
        <>
          <View style={[styles.row, styles.wrap]}>
            <DropdownField
              label="Date"
              icon="calendar"
              minWidth={155}
              value={dayText(chosen, now)}
              isOpen={open === "date"}
              onPress={() => setOpen(open === "date" ? null : "date")}
            />
            <DropdownField
              label="Time"
              icon="clock"
              minWidth={130}
              value={timeText(chosen)}
              isOpen={open === "time"}
              onPress={() => setOpen(open === "time" ? null : "time")}
            />
          </View>
          {open && (
            // The choices open at the bottom of the pop-up, so it scrolls down to show them.
            <View onLayout={scrollToEnd}>
              {open === "date" ? (
                <Calendar
                  value={chosen}
                  days={days.map(({ date }) => date)}
                  onChange={(date) => change(sameTimeOn(findDay(date), chosen))}
                />
              ) : (
                <DropdownList
                  options={findDay(chosen).times.map((value) => ({
                    value,
                    title: timeText(new Date(value)),
                  }))}
                  value={time}
                  onChange={change}
                />
              )}
            </View>
          )}
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  wrap: { flexWrap: "wrap" },
});
