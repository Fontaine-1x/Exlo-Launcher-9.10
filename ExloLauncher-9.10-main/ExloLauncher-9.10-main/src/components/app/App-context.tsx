"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { invoke } from "@tauri-apps/api/core";

export type PageKey =
  | "home"
  | "library"
  | "itemshop"
  | "settings"
  | "leaderboard"
  | "donations";

export type ThemeKey =
  | "purple"
  | "blue"
  | "emerald"
  | "rose"
  | "black"
  | "cotoncandy";

export type PlayerStats = {
  level: number;
  vbucks: number;
  arenaPoints: number;
};

export interface Build {
  id: string;
  name: string;
  path: string;
  version: string;
  artIndex: string;
}

type DownloadFile = {
  name: string;
  type: string;
  progress: number;
  speed: string;
  status: "waiting" | "downloading" | "complete";
};

type DownloadModalState = {
  open: boolean;
  files: DownloadFile[];
  overallProgress: number;
  totalFiles: number;
  completedFiles: number;
  currentFileIndex: number;
};

export const themes = [
  { key: "purple", label: "Purple", color: "#8b5cf6" },
  { key: "blue", label: "Blue", color: "#3b82f6" },
  { key: "emerald", label: "Green", color: "#10b981" },
  { key: "rose", label: "Pink", color: "#f43f5e" },
  { key: "black", label: "Black", color: "#000000" },
  { key: "cotton-candy", label: "Cotton Candy", color: "#b811b8" },
];

type AppContextType = {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;

  username: string;
  setUsername: (username: string) => void;

  email: string;
  password: string;

  setEmail: (email: string) => void;
  setPassword: (password: string) => void;

  avatarUrl: string;
  setAvatarUrl: (url: string) => void;

  accountId: string;
  setAccountId: (id: string) => void;

  stats: PlayerStats;
  setStats: (stats: PlayerStats) => void;

  currentPage: PageKey;
  setCurrentPage: (page: PageKey) => void;

  theme: ThemeKey;
  setTheme: (theme: ThemeKey) => void;
  themes: typeof themes;

  profilePanelOpen: boolean;
  setProfilePanelOpen: (open: boolean) => void;

  builds: Build[];
  setBuilds: React.Dispatch<React.SetStateAction<Build[]>>;
  addBuild: (build: Omit<Build, "id">) => void;
  removeBuild: (id: string) => void;
  launchBuild: (id: string) => void;
  launchingBuildId: string | null;

  downloadModal: DownloadModalState;
  closeDownloadModal: () => void;

  editOnRelease: boolean;
  setEditOnRelease: (value: boolean) => void;

  disablePreEdits: boolean;
  setDisablePreEdits: (value: boolean) => void;

  resetOnRelease: boolean;
  setResetOnRelease: (value: boolean) => void;

  bubbleWrapBuilds: boolean;
  setBubbleWrapBuilds: (value: boolean) => void;

  mobileBuilds: boolean;
  setMobileBuilds: (value: boolean) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [username, setUsername] = useState(
    () => localStorage.getItem("username") ?? "",
  );
  const [email, setEmail] = useState(() => localStorage.getItem("email") ?? "");
  const [password, setPassword] = useState(
    () => localStorage.getItem("password") ?? "",
  );
  const [avatarUrl, setAvatarUrl] = useState(
    () => localStorage.getItem("avatarUrl") ?? "",
  );
  const [accountId, setAccountId] = useState(
    () => localStorage.getItem("accountId") ?? "",
  );

  const [stats, setStats] = useState<PlayerStats>({
    level: 1,
    vbucks: 0,
    arenaPoints: 0,
  });

  const [currentPage, setCurrentPage] = useState<PageKey>("home");
  const [theme, setThemeState] = useState<ThemeKey>("purple");
  const [profilePanelOpen, setProfilePanelOpen] = useState(false);
  const [builds, setBuilds] = useState<Build[]>([]);
  const [launchingBuildId, setLaunchingBuildId] = useState<string | null>(null);

  const [downloadModal, setDownloadModal] = useState<DownloadModalState>({
    open: false,
    files: [],
    overallProgress: 0,
    totalFiles: 0,
    completedFiles: 0,
    currentFileIndex: 0,
  });

  const [editOnRelease, setEditOnReleaseState] = useState(
    () => localStorage.getItem("editOnRelease") === "true",
  );

  const [resetOnRelease, setResetOnReleaseState] = useState(
    () => localStorage.getItem("resetOnRelease") === "true",
  );

  const [disablePreEdits, setDisablePreEditsState] = useState(
    () => localStorage.getItem("disablePreEdits") === "true",
  );

  const [bubbleWrapBuilds, setBubbleWrapBuildsState] = useState(
    () => localStorage.getItem("bubbleWrapBuilds") === "true",
  );

  const [mobileBuilds, setMobileBuildsState] = useState(
    () => localStorage.getItem("mobileBuilds") === "true",
  );

  useEffect(() => {
    localStorage.setItem("bubbleWrapBuilds", bubbleWrapBuilds.toString());
  }, [bubbleWrapBuilds]);

  useEffect(() => {
    localStorage.setItem("mobileBuilds", mobileBuilds.toString());
  }, [mobileBuilds]);

  useEffect(() => {
    localStorage.setItem("username", username);
  }, [username]);

  useEffect(() => {
    localStorage.setItem("email", email);
  }, [email]);

  useEffect(() => {
    localStorage.setItem("password", password);
  }, [password]);

  useEffect(() => {
    localStorage.setItem("avatarUrl", avatarUrl);
  }, [avatarUrl]);

  useEffect(() => {
    localStorage.setItem("accountId", accountId);
  }, [accountId]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as ThemeKey | null;
    const initialTheme = savedTheme ?? "purple";

    setThemeState(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);
  }, []);

  const setTheme = (newTheme: ThemeKey) => {
    setThemeState(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  const addBuild = (build: Omit<Build, "id">) => {
    setBuilds((prev) => [...prev, { ...build, id: crypto.randomUUID() }]);
  };

  const removeBuild = (id: string) => {
    setBuilds((prev) => prev.filter((b) => b.id !== id));
  };

  const launchBuild = (id: string) => {
    setLaunchingBuildId(id);
    setTimeout(() => setLaunchingBuildId(null), 5000);
  };

  const closeDownloadModal = () => {
    setDownloadModal((prev) => ({ ...prev, open: false }));
  };

  useEffect(() => {
    async function loadBuilds() {
      try {
        const data = await invoke<any>("load_builds");
        if (data) setBuilds(data);
      } catch {}
    }

    loadBuilds();
  }, []);

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,

        username,
        setUsername,

        email,
        password,

        setEmail,
        setPassword,

        avatarUrl,
        setAvatarUrl,

        accountId,
        setAccountId,

        stats,
        setStats,

        currentPage,
        setCurrentPage,

        theme,
        setTheme,
        themes,

        profilePanelOpen,
        setProfilePanelOpen,

        builds,
        setBuilds,
        addBuild,
        removeBuild,
        launchBuild,
        launchingBuildId,

        downloadModal,
        closeDownloadModal,

        editOnRelease,
        setEditOnRelease: setEditOnReleaseState,

        setDisablePreEdits: setDisablePreEditsState,
        disablePreEdits,

        resetOnRelease,
        setResetOnRelease: setResetOnReleaseState,

        bubbleWrapBuilds,
        setBubbleWrapBuilds: setBubbleWrapBuildsState,

        mobileBuilds,
        setMobileBuilds: setMobileBuildsState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
