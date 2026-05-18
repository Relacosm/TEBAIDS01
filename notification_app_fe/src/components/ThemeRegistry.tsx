"use client";

import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import React from "react";

const theme = createTheme({
  palette: {
    mode: "light",
    primary:   { main: "#000000" },
    secondary: { main: "#000000" },
    background: { default: "#ffffff", paper: "#ffffff" },
    text: { primary: "#000000", secondary: "#333333" },
    success: { main: "#000000" },
    warning: { main: "#000000" },
    info: { main: "#000000" },
  },
  typography: {
    fontFamily: "'Courier New', Courier, monospace",
    button: { textTransform: "uppercase", letterSpacing: "1px", fontWeight: "bold" },
    h6: { textTransform: "uppercase", letterSpacing: "2px", fontWeight: "bold" },
    h4: { textTransform: "uppercase", letterSpacing: "2px", fontWeight: "bold" },
    subtitle1: { textTransform: "uppercase", letterSpacing: "1px", fontWeight: "bold" },
    body2: { letterSpacing: "0.5px" },
    caption: { textTransform: "uppercase", letterSpacing: "1px" },
  },
  shape: { borderRadius: 0 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: "1px solid #000000",
          boxShadow: "none",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: "1px solid #000000",
          boxShadow: "none",
        },
        contained: {
          backgroundColor: "#000000",
          color: "#ffffff",
          "&:hover": { backgroundColor: "#333333", boxShadow: "none" },
        },
        outlined: {
          backgroundColor: "#ffffff",
          color: "#000000",
          "&:hover": { backgroundColor: "#f0f0f0" },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#ffffff",
          color: "#000000",
          borderBottom: "1px solid #000000",
          boxShadow: "none",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: "1px solid #000000",
          backgroundColor: "#ffffff",
          color: "#000000",
          textTransform: "uppercase",
          fontWeight: "bold",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          "& .MuiOutlinedInput-notchedOutline": {
            border: "1px solid #000000",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            border: "1px solid #000000",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: "2px solid #000000",
          },
        },
      },
    },
  },
});

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
