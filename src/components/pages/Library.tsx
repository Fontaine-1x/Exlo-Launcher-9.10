"use client";

import { useState, useEffect } from "react";
import { useApp, type Build } from "../app/App-context";
import { invoke } from "@tauri-apps/api/core";
import { useToast } from "../app/Error-Toast";
import { listen } from "@tauri-apps/api/event";
import {
  Plus,
  Trash2,
  X,
  Play,
  CheckCircle2,
  Download,
  Check,
  ChevronRight,
  FolderOpen,
} from "lucide-react";

function DownloadModal({ onCancel, onComplete }: any) {
  const [file, setFile] = useState("");
  const [progress, setProgress] = useState(0);
  const { showError, ToastElement } = useToast();
  const [downloaded, setDownloaded] = useState(0);
  const [total, setTotal] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [status, setStatus] = useState<"downloading" | "complete">(
    "downloading",
  );

  useEffect(() => {
    let unlisten: any;

    listen("download-progress", (event: any) => {
      try {
        const data = event.payload;
        setFile(data.file);
        setProgress(data.progress);
        setDownloaded(data.downloaded);
        setTotal(data.total);
        setSpeed(data.speed);

        if (data.progress >= 100 && status !== "complete") {
          setStatus("complete");
          setTimeout(() => {
            onComplete();
          }, 800);
        }
      } catch (err: any) {
        showError(err?.message || String(err) || "Download error");
      }
    })
      .then((fn) => (unlisten = fn))
      .catch((err: any) =>
        showError(
          err?.message ||
          String(err) ||
          "Failed to listen for download progress",
        ),
      );

    return () => {
      if (unlisten) unlisten();
    };
  }, [showError, onComplete]);

  function formatBytes(bytes: number) {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(1) + " " + sizes[i];
  }

  function formatSpeed(bytes: number) {
    if (!bytes) return "0 KB/s";
    if (bytes > 1_000_000) return (bytes / 1_000_000).toFixed(1) + " MB/s";
    return (bytes / 1024).toFixed(0) + " KB/s";
  }

  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: "fade-in-up 0.2s ease-out",
        }}
      >
        <div
          style={{
            width: "min(360px, 90vw)",
            borderRadius: 14,
            border: "1px solid var(--border)",
            background: "var(--card)",
            overflow: "hidden",
            animation: "slide-right 0.25s ease-out",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 20px 14px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background:
                    status === "complete"
                      ? "rgba(34, 197, 94, 0.1)"
                      : "color-mix(in oklab, var(--primary) 15%, transparent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {status === "complete" ? (
                  <CheckCircle2
                    style={{ width: 18, height: 18, color: "#22c55e" }}
                  />
                ) : (
                  <Download
                    style={{ width: 18, height: 18, color: "var(--primary)" }}
                  />
                )}
              </div>
              <div>
                <p
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--foreground)",
                    margin: 0,
                  }}
                >
                  {status === "complete"
                    ? "Download Complete"
                    : "Downloading Files"}
                </p>
                {status === "downloading" && (
                  <p
                    style={{
                      fontSize: 11,
                      color: "var(--muted-foreground)",
                      margin: "2px 0 0",
                      maxWidth: 200,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {file}
                  </p>
                )}
              </div>
            </div>
            {status === "complete" && (
              <button
                onClick={onCancel}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  color: "var(--muted-foreground)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--muted)";
                  e.currentTarget.style.color = "var(--foreground)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--background)";
                  e.currentTarget.style.color = "var(--muted-foreground)";
                }}
              >
                <X style={{ width: 14, height: 14 }} />
              </button>
            )}
          </div>

          <div style={{ padding: "16px 20px 20px" }}>
            {status === "downloading" && (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    color: "var(--foreground)",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>
                    {Math.round(progress)}%
                  </span>
                  <span style={{ color: "var(--muted-foreground)" }}>
                    {formatSpeed(speed)}
                  </span>
                </div>

                <div
                  style={{
                    height: 6,
                    width: "100%",
                    background: "var(--muted)",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      background: "var(--primary)",
                      borderRadius: 3,
                      width: `${progress}%`,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>

                <div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                  {formatBytes(downloaded)} / {formatBytes(total)}
                </div>

                <button
                  onClick={onCancel}
                  style={{
                    marginTop: 8,
                    width: "100%",
                    padding: "10px 0",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "transparent",
                    color: "var(--muted-foreground)",
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--muted)";
                    e.currentTarget.style.color = "var(--foreground)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "var(--muted-foreground)";
                  }}
                >
                  Cancel
                </button>
              </div>
            )}

            {status === "complete" && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  padding: "16px 0",
                }}
              >
                <CheckCircle2
                  style={{ width: 40, height: 40, color: "#22c55e" }}
                />
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--muted-foreground)",
                    margin: 0,
                  }}
                >
                  Launching game...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      {ToastElement}
    </>
  );
}

function AddBuildModal({ onClose }: { onClose: () => void }) {
  const { setBuilds } = useApp();
  const [step, setStep] = useState(1);
  const [buildPath, setBuildPath] = useState("");
  const { showError, ToastElement } = useToast();
  const [buildInfo, setBuildInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function pickFolder() {
    try {
      const folder = await invoke<string | null>("open_folder_dialog");
      if (folder) setBuildPath(folder);
      else showError("No folder selected");
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to open folder dialog");
    }
  }

  async function verifyBuild() {
    if (!buildPath) return;
    setLoading(true);
    try {
      const result: any = await invoke("import_build", { path: buildPath });
      setBuildInfo(result);
      setStep(2);
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to import build");
    }
    setLoading(false);
  }

  async function confirmImport() {
    if (!buildInfo) return;
    try {
      const existing = await invoke<Build[] | null>("load_builds");
      const cleanVersion =
        typeof buildInfo.version === "string"
          ? buildInfo.version.replace(/\+\+Fortnite\+Release-/g, "").trim()
          : "";

      const newBuild: Build = {
        id: crypto.randomUUID(),
        name: `CL-${Math.floor(Math.random() * 9000 + 1000)}`,
        path: buildInfo.path,
        version: "Fortnite " + cleanVersion || "Unknown Version",
        artIndex: buildInfo.splashPath,
      };
      const updated = [...(existing ?? []), newBuild];
      setBuilds(updated);
      await invoke("save_builds", { buildsJson: JSON.stringify(updated) });
      onClose();
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to save build");
    }
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <>
      <div
        onClick={handleBackdropClick}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: "fade-in-up 0.2s ease-out",
        }}
      >
        <div
          style={{
            width: "min(420px, 92vw)",
            borderRadius: 14,
            border: "1px solid var(--border)",
            background: "var(--card)",
            overflow: "hidden",
            animation: "slide-right 0.25s ease-out",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              padding: "20px 20px 16px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  letterSpacing: "0.12em",
                  color: "var(--muted-foreground)",
                  textTransform: "uppercase",
                  margin: "0 0 4px",
                }}
              >
                Step {step} of 2
              </p>
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: "var(--foreground)",
                  margin: 0,
                }}
              >
                {step === 1 ? "Select a Build" : "Confirm Import"}
              </h2>
              <div
                style={{
                  marginTop: 12,
                  height: 3,
                  width: 120,
                  borderRadius: 2,
                  background: "var(--muted)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    background: "var(--primary)",
                    borderRadius: 2,
                    width: step === 1 ? "50%" : "100%",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "transparent",
                border: "none",
                color: "var(--muted-foreground)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--muted)";
                e.currentTarget.style.color = "var(--foreground)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--muted-foreground)";
              }}
            >
              <X style={{ width: 14, height: 14 }} />
            </button>
          </div>

          <div style={{ padding: "20px" }}>
            {step === 1 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  animation: "fade-in-up 0.25s ease-out",
                }}
              >
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--muted-foreground)",
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  Choose a directory containing{" "}
                  <span
                    style={{
                      color: "var(--foreground)",
                      fontFamily: "monospace",
                      fontSize: 12,
                    }}
                  >
                    Engine
                  </span>{" "}
                  and{" "}
                  <span
                    style={{
                      color: "var(--foreground)",
                      fontFamily: "monospace",
                      fontSize: 12,
                    }}
                  >
                    FortniteGame
                  </span>{" "}
                  folders.
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--background)",
                  }}
                >
                  <FolderOpen
                    style={{
                      width: 16,
                      height: 16,
                      color: "var(--muted-foreground)",
                      flexShrink: 0,
                    }}
                  />
                  <input
                    value={buildPath}
                    onChange={(e) => setBuildPath(e.target.value)}
                    placeholder="No folder selected"
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 13,
                      color: "var(--foreground)",
                    }}
                  />
                  <button
                    onClick={pickFolder}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      background: "var(--muted)",
                      border: "none",
                      color: "var(--foreground)",
                      fontSize: 11,
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.filter = "brightness(1.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.filter = "brightness(1)";
                    }}
                  >
                    Browse
                  </button>
                </div>
              </div>
            )}

            {step === 2 && buildInfo && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  animation: "fade-in-up 0.25s ease-out",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    color: "var(--primary)",
                  }}
                >
                  <Check style={{ width: 14, height: 14 }} />
                  <span style={{ fontWeight: 500 }}>Build identified</span>
                </div>

                <div
                  style={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    overflow: "hidden",
                    background: "var(--background)",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      height: 140,
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={buildInfo.splashPath}
                      alt="Build splash"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.4s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.03)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to top, var(--card) 0%, transparent 60%)",
                      }}
                    />
                  </div>
                  <div style={{ padding: "12px 14px" }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--foreground)",
                      }}
                    >
                      Fortnite {buildInfo.version}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontFamily: "monospace",
                        color: "var(--muted-foreground)",
                        marginTop: 4,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {buildInfo.path}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 20px",
              borderTop: "1px solid var(--border)",
            }}
          >
            <button
              onClick={step === 1 ? onClose : () => setStep(1)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--muted-foreground)",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--foreground)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "var(--muted-foreground)";
              }}
            >
              {step === 1 ? "Cancel" : "Back"}
            </button>

            {step === 1 ? (
              <button
                onClick={verifyBuild}
                disabled={!buildPath || loading}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: "var(--primary)",
                  border: "none",
                  color: "var(--primary-foreground)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: !buildPath || loading ? "not-allowed" : "pointer",
                  opacity: !buildPath || loading ? 0.4 : 1,
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  if (buildPath && !loading) {
                    e.currentTarget.style.filter = "brightness(1.1)";
                    e.currentTarget.style.transform = "scale(1.02)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.filter = "brightness(1)";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {loading ? "Verifying..." : "Continue"}
                {!loading && <ChevronRight style={{ width: 12, height: 12 }} />}
              </button>
            ) : (
              <button
                onClick={confirmImport}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: "var(--primary)",
                  border: "none",
                  color: "var(--primary-foreground)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.filter = "brightness(1.1)";
                  e.currentTarget.style.transform = "scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.filter = "brightness(1)";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                Import Build
              </button>
            )}
          </div>
        </div>
      </div>
      {ToastElement}
    </>
  );
}

function BuildCard({
  build,
  onLaunch,
  index,
}: {
  build: Build;
  onLaunch: () => void;
  index: number;
}) {
  const { builds, setBuilds, bubbleWrapBuilds } = useApp();
  const [hovered, setHovered] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  void showDownload;
  const { accountId, username, email, password } = useApp();
  const { showError, ToastElement } = useToast();

  async function handleLaunch() {
    setShowDownload(true);

    if (!accountId || !username) {
      showError("Account information is missing. Please log in again.");
      setShowDownload(false);
      return;
    }

    const editOnRelease = localStorage.getItem("editOnRelease") === "true";
    const mobileBuilds = localStorage.getItem("mobileBuilds") === "true";

    try {
      await invoke("launch", {
        path: build.path,
        email,
        password,
        bubbleWrapBuilds,
        editOnRelease,
        mobileBuilds,
      });
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to launch the game");
      setShowDownload(false);
    }
  }

  async function handleCloseGame() {
    try {
      await invoke("close_game");
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to close game");
    }
  }

  async function handleRemove() {
    try {
      const updated = builds.filter((b) => b.id !== build.id);
      setBuilds(updated);
      await invoke("save_builds", { buildsJson: JSON.stringify(updated) });
    } catch (err: any) {
      showError(err?.message || String(err) || "Failed to remove build");
    }
  }

  return (
    <>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          width: 240,
          flexShrink: 0,
          borderRadius: 16,
          overflow: "hidden",
          background: "var(--card)",
          border: `1px solid ${hovered ? "var(--primary)" : "var(--border)"}`,
          cursor: "pointer",
          transition: "all 0.25s ease",
          transform: hovered ? "translateY(-8px)" : "translateY(0)",
          boxShadow: hovered
            ? "0 22px 50px rgba(0,0,0,0.4)"
            : "0 10px 25px rgba(0,0,0,0.18)",
          animation: `fade-in-up 0.4s ease-out ${index * 0.05}s both`,
        }}
      >
        <div
          style={{
            position: "relative",
            aspectRatio: "3/4",
            overflow: "hidden",
          }}
        >
          <img
            src={build.artIndex}
            alt={build.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: hovered
                ? "blur(5px) brightness(0.4)"
                : "brightness(0.9)",
              transform: hovered ? "scale(1.08)" : "scale(1)",
              transition: "all 0.4s ease",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.25) 50%, transparent 75%)",
            }}
          />

          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 12,
              right: 12,
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#fff",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {build.version}
            </div>

            <div
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,0.75)",
                fontFamily: "monospace",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {build.name}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: hovered ? 1 : 0,
              transform: hovered ? "scale(1)" : "scale(0.85)",
              transition: "all 0.25s ease",
            }}
          >
            <button
              onClick={() => {
                onLaunch();
                handleLaunch();
              }}
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Play
                style={{
                  width: 24,
                  height: 24,
                  color: "var(--primary-foreground)",
                  marginLeft: 2,
                }}
              />
            </button>
          </div>

          <div
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              display: "flex",
              gap: 6,
              opacity: hovered ? 1 : 0,
              transition: "all 0.2s ease",
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "rgba(0,0,0,0.45)",
                border: "none",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(239,68,68,0.9)";
                e.currentTarget.style.transform = "scale(1.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(0,0,0,0.45)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <Trash2 style={{ width: 13, height: 13 }} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCloseGame();
              }}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "rgba(0,0,0,0.45)",
                border: "none",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.15)";
                e.currentTarget.style.transform = "scale(1.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(0,0,0,0.45)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <X style={{ width: 13, height: 13 }} />
            </button>
          </div>
        </div>
      </div>

      {ToastElement}
    </>
  );
}

export function LibraryPage() {
  const { builds, setBuilds } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const { showError, ToastElement } = useToast();

  useEffect(() => {
    let loaded = false;
    async function load() {
      try {
        const result = await invoke<Build[] | null>("load_builds");
        if (!loaded) {
          setBuilds(result && Array.isArray(result) ? result : []);
          loaded = true;
        }
      } catch (e: any) {
        console.error("Load builds error:", e);
        showError(e?.message || String(e) || "Failed to load builds");
        setBuilds([]);
      }
    }
    load();
  }, [setBuilds, showError]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "32px 32px 90px",
        animation: "fade-in-up 0.35s ease-out",
      }}
    >
      <div
        style={{
          marginBottom: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "var(--foreground)",
              margin: "0 0 6px",
            }}
          >
            Library
          </h1>
          <p
            style={{
              fontSize: 13,
              color: "var(--muted-foreground)",
              margin: 0,
            }}
          >
            {`${builds.length} build${builds.length !== 1 ? "s" : ""} available`}
          </p>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
            gap: 18,
          }}
        >
          {builds.map((build, index) => (
            <BuildCard
              key={build.id}
              build={build}
              index={index}
              onLaunch={() => setShowDownload(true)}
            />
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowAddModal(true)}
        style={{
          position: "fixed",
          bottom: 26,
          right: 26,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 22px",
          borderRadius: 14,
          background:
            "linear-gradient(135deg, var(--primary), color-mix(in oklab, var(--primary) 70%, white))",
          border: "none",
          color: "white",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          boxShadow: "0 12px 35px rgba(0,0,0,0.35)",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0) scale(1)";
        }}
      >
        <Plus style={{ width: 18, height: 18 }} />
        Add Build
      </button>

      {showAddModal && <AddBuildModal onClose={() => setShowAddModal(false)} />}

      {showDownload && (
        <DownloadModal
          onCancel={() => setShowDownload(false)}
          onComplete={() => setShowDownload(false)}
        />
      )}

      {ToastElement}
    </div>
  );
}
