import React, { useState } from "react";
import { AuthUser } from "../types/omnicloud";
import { loginOperator } from "../services/OmnicloudApi";
import { CornerScrews } from "./CornerScrews";

interface RackAuthModalProps {
  onAuthenticated: (user: AuthUser) => void;
  onContinueOffline: () => void;
  inline?: boolean;
}

export const RackAuthModal: React.FC<RackAuthModalProps> = ({
  onAuthenticated,
  onContinueOffline,
  inline = false,
}) => {
  const [username, setUsername] = useState("admin-01");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const auth = await loginOperator(
        username.trim(),
        password,
        mfaCode.trim(),
      );
      onAuthenticated(auth.user);
    } catch (err: any) {
      setError(err?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVisitorLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const auth = await loginOperator("guest", "password123", "");
      onAuthenticated(auth.user);
    } catch {
      onContinueOffline();
    } finally {
      setLoading(false);
    }
  };

  const gatewayForm = (
    <div className="totem-gateway-body">
      {/* Prominent Visitor Read-Only Module */}
      <div className="visitor-access-box">
        <div className="visitor-access-info">
          <div className="visitor-access-header">
            <span className="visitor-badge">Read-Only Access</span>
            <span className="visitor-title">Visitor Inspection Mode</span>
          </div>
          <p className="visitor-desc">
            Visiting Ryan&apos;s home server? Enter with one click to inspect
            live cluster telemetry and mesh topology.
          </p>
        </div>
        <button
          type="button"
          className="visitor-enter-btn"
          disabled={loading}
          onClick={handleVisitorLogin}
        >
          {loading ? "Connecting..." : "Enter as Visitor →"}
        </button>
      </div>

      <div className="gateway-seam-divider">Or SuperAdmin Credentials</div>

      {error && <div className="rack-error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="rack-auth-form">
        <div className="gateway-form-grid">
          <label className="rack-field">
            <span className="rack-field-label">Operator Username</span>
            <input
              type="text"
              className="rack-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </label>

          <label className="rack-field">
            <span className="rack-field-label">Passphrase</span>
            <input
              type="password"
              className="rack-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              autoComplete="current-password"
            />
          </label>
        </div>

        <label className="rack-field">
          <span className="rack-field-label">
            <span>TOTP MFA Code</span>
            <span className="rack-field-hint">SuperAdmin Required</span>
          </span>
          <input
            type="text"
            className="rack-input"
            inputMode="numeric"
            maxLength={6}
            value={mfaCode}
            onChange={(e) => setMfaCode(e.target.value)}
            placeholder="000000"
            style={{ letterSpacing: "0.18em" }}
          />
        </label>

        <button type="submit" className="rack-submit-btn" disabled={loading}>
          {loading ? "VERIFYING TOKEN CLAIMS..." : "AUTHORIZE SUPERADMIN ↵"}
        </button>
      </form>
    </div>
  );

  if (inline) {
    return gatewayForm;
  }

  return (
    <div className="auth-backdrop">
      <div className="totem-monolith" style={{ position: "relative" }}>
        <CornerScrews />
        <div className="totem-pedestal">
          <span className="totem-pedestal-left">
            <span className="totem-pedestal-dot" />
            Control Plane Gateway
          </span>
          <span className="totem-pedestal-right">JWT Auth</span>
        </div>
        {gatewayForm}
      </div>
    </div>
  );
};
