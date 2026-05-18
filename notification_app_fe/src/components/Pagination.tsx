"use client";

import { Stack, Button, Typography } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";

interface Props {
  page: number;
  total: number;
  limit: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function Pagination({ page, total, limit, onPrev, onNext }: Props) {
  const totalPages = Math.ceil(total / limit) || 1;
  return (
    <Stack sx={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 2, mt: 3 }}>
      <Button
        id="pagination-prev"
        variant="outlined"
        size="small"
        startIcon={<ChevronLeft />}
        onClick={onPrev}
        disabled={page <= 1}
      >
        Prev
      </Button>
      <Typography variant="body2" color="text.secondary">
        Page {page} of {totalPages}
      </Typography>
      <Button
        id="pagination-next"
        variant="outlined"
        size="small"
        endIcon={<ChevronRight />}
        onClick={onNext}
        disabled={page >= totalPages}
      >
        Next
      </Button>
    </Stack>
  );
}
