import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#C22B24",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "14px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            border: "5px solid rgba(243, 240, 234, 0.9)",
            borderRadius: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* Speech dossier plate */}
          <div
            style={{
              width: "104px",
              height: "78px",
              backgroundColor: "#F3F0EA",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              position: "relative",
            }}
          >
            {/* Left subtle barcode bars */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: "5px", height: "42px" }}>
              <div style={{ width: "6px", height: "38px", backgroundColor: "rgba(194,43,36,0.32)" }} />
              <div style={{ width: "5px", height: "28px", backgroundColor: "rgba(194,43,36,0.32)" }} />
            </div>

            {/* Bold central exclamation */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div
                style={{
                  width: "15px",
                  height: "36px",
                  backgroundColor: "#1C1715",
                  borderRadius: "2px",
                }}
              />
              <div
                style={{
                  width: "15px",
                  height: "12px",
                  backgroundColor: "#C22B24",
                  borderRadius: "2px",
                }}
              />
            </div>

            {/* Right subtle barcode bars */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: "5px", height: "42px" }}>
              <div style={{ width: "5px", height: "28px", backgroundColor: "rgba(194,43,36,0.32)" }} />
              <div style={{ width: "6px", height: "38px", backgroundColor: "rgba(194,43,36,0.32)" }} />
            </div>
          </div>

          {/* Speech tail */}
          <div
            style={{
              width: "104px",
              display: "flex",
              justifyContent: "flex-start",
              paddingLeft: "14px",
            }}
          >
            <div
              style={{
                width: "0px",
                height: "0px",
                borderLeft: "0px solid transparent",
                borderRight: "22px solid transparent",
                borderTop: "18px solid #F3F0EA",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
