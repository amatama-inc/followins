import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ORGANIZATION_NAME, SITE_URL } from "./seo";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

let cachedLogoSrc: string | null = null;

async function getLogoDataUrl(): Promise<string> {
  if (cachedLogoSrc) return cachedLogoSrc;
  const logoBuffer = await readFile(join(process.cwd(), "public", "logo.png"));
  cachedLogoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;
  return cachedLogoSrc;
}

export async function createFollowinsOgImage() {
  const logoSrc = await getLogoDataUrl();
  const displayHost = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.16), transparent 45%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 36px 36px, 36px 36px",
          padding: "56px 64px",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand + Privacy Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              width={52}
              height={52}
              alt="Followins Logo"
              style={{
                borderRadius: "12px",
              }}
            />
            <span
              style={{
                fontSize: "28px",
                fontWeight: 800,
                letterSpacing: "0.04em",
                color: "#fafafa",
              }}
            >
              FOLLOWINS
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#34d399",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: "#10b981",
              }}
            />
            <span>100% Client-Side Privacy</span>
          </div>
        </div>

        {/* Main Editorial Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "960px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "62px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#fafafa",
            }}
          >
            <span>Lacak Unfollower Instagram</span>
            <span style={{ color: "#34d399" }}>Tanpa Login &amp; Tanpa Password.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#a1a1aa",
              maxWidth: "860px",
            }}
          >
            Unggah file ZIP ekspor data Instagram Anda langsung di browser. Aman dari banned, hasil instan dengan grafik analitik dan ekspor PDF.
          </div>
        </div>

        {/* Bottom Feature Pills + Domain */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "28px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            {[
              "Tanpa Login IG",
              "Data Tidak ke Server",
              "Grafik & Ekspor PDF",
            ].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 18px",
                  borderRadius: "10px",
                  backgroundColor: "#18181b",
                  border: "1px solid #27272a",
                  color: "#e4e4e7",
                  fontSize: "18px",
                  fontWeight: 600,
                }}
              >
                {label}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px",
            }}
          >
            <span
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#fafafa",
              }}
            >
              {displayHost}
            </span>
            <span
              style={{
                fontSize: "14px",
                color: "#71717a",
                letterSpacing: "0.06em",
              }}
            >
              BY {ORGANIZATION_NAME.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
