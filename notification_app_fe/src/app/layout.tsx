import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "Campus Notification System",
  description: "Stay updated with placement drives, results, and events on your campus.",
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary:   { main: "#1565C0" },
    secondary: { main: "#00897B" },
    background: { default: "#F4F6F9" },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', sans-serif",
  },
  components: {
    MuiCard: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <NavBar />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
