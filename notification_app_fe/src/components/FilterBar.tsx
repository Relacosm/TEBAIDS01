"use client";

import {
  FormControl, InputLabel, Select, MenuItem, Stack,
  TextField, SelectChangeEvent,
} from "@mui/material";
import { NotificationType } from "@/types/notification";

interface Props {
  type: NotificationType;
  limit: number;
  onTypeChange: (t: NotificationType) => void;
  onLimitChange: (n: number) => void;
}

const TYPES: { label: string; value: NotificationType }[] = [
  { label: "All Types", value: "all" },
  { label: "Placement",  value: "Placement" },
  { label: "Result",     value: "Result" },
  { label: "Event",      value: "Event" },
];

export default function FilterBar({ type, limit, onTypeChange, onLimitChange }: Props) {
  return (
    <Stack sx={{ flexDirection: { xs: "column", sm: "row" }, gap: 2, mb: 3 }}>
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel id="type-filter-label">Type</InputLabel>
        <Select
          labelId="type-filter-label"
          id="type-filter-select"
          value={type}
          label="Type"
          onChange={(e: SelectChangeEvent) =>
            onTypeChange(e.target.value as NotificationType)
          }
        >
          {TYPES.map((t) => (
            <MenuItem key={t.value} value={t.value}>
              {t.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        id="limit-input"
        label="Items per page"
        type="number"
        size="small"
        value={limit}
        onChange={(e) => {
          const v = parseInt(e.target.value);
          if (v > 0 && v <= 100) onLimitChange(v);
        }}
        slotProps={{ htmlInput: { min: 1, max: 100 } }}
        sx={{ width: 140 }}
      />
    </Stack>
  );
}
