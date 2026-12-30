const TOKENS = [
  { delay: "0s" },
  { delay: "0.7s" },
  { delay: "1.3s" },
  { delay: "0.4s" },
  { delay: "1.8s" },
  { delay: "1s" },
] as const;

/**
 * Animated neighbourhood-to-recycling loop used in the landing hero. The SVG
 * stays local and crisp at every breakpoint, while slow orbit rings, flowing
 * route packets, spinning truck wheels and floating material tokens make the
 * track feel live. All motion is disabled by `prefers-reduced-motion`.
 */
export function HeroCollectionLoop() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 720 860"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Dhaka neighbourhood houses sending sorted plastic, paper, glass, metal, organic and e-waste past a central collection bin to a moving recycling truck."
      className="h-full w-full"
    >
      <defs>
        <pattern id="hero-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill="#F6F2E8" opacity="0.5" />
        </pattern>
        <filter id="hero-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="10"
            floodColor="#000000"
            floodOpacity="0.28"
          />
        </filter>
        <radialGradient id="hero-hub-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9F26B" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C9F26B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="720" height="860" fill="#10231B" />
      <rect width="720" height="860" fill="url(#hero-dots)" opacity="0.13" />

      {/* Warm lime sun behind the recovery loop */}
      <circle cx="566" cy="178" r="228" fill="#C9F26B" />
      <circle
        cx="566"
        cy="178"
        r="192"
        fill="none"
        stroke="#10231B"
        strokeWidth="2"
        strokeDasharray="4 12"
        opacity="0.28"
        className="hero-orbit-slow"
      />

      {/* Deep green field behind the central hub */}
      <circle cx="350" cy="412" r="254" fill="#155E43" />
      <circle
        cx="350"
        cy="412"
        r="254"
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="1.5"
        opacity="0.12"
      />

      {/* Street and road */}
      <path d="M0 694c186-22 386-22 720 0v166H0Z" fill="#0B1B15" />
      <path
        d="M0 694c186-22 386-22 720 0"
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="2"
        opacity="0.16"
      />
      <path
        d="M30 752h84M148 752h84M266 752h84M384 752h84M502 752h84M620 752h70"
        stroke="#C9F26B"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
        className="hero-dash-flow"
      />

      {/* Neighbourhood houses */}
      <g>
        <rect
          x="44"
          y="148"
          width="108"
          height="96"
          rx="8"
          fill="#E8D9BE"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M28 152 98 92l70 60Z"
          fill="#E56B4A"
          stroke="#10231B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect
          x="84"
          y="186"
          width="28"
          height="58"
          rx="5"
          fill="#155E43"
          stroke="#10231B"
          strokeWidth="4"
        />
        <rect
          x="56"
          y="170"
          width="18"
          height="22"
          rx="4"
          fill="#72C7D9"
          stroke="#10231B"
          strokeWidth="3.5"
        />
        <rect
          x="122"
          y="170"
          width="18"
          height="22"
          rx="4"
          fill="#72C7D9"
          stroke="#10231B"
          strokeWidth="3.5"
        />
      </g>
      <g>
        <rect
          x="164"
          y="126"
          width="96"
          height="86"
          rx="8"
          fill="#F6F2E8"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M150 130 212 78l62 52Z"
          fill="#72C7D9"
          stroke="#10231B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect
          x="196"
          y="160"
          width="24"
          height="52"
          rx="5"
          fill="#E56B4A"
          stroke="#10231B"
          strokeWidth="4"
        />
        <circle
          cx="242"
          cy="148"
          r="11"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="4"
        />
        <path
          d="M212 226v22"
          stroke="#10231B"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
      <g>
        <rect
          x="282"
          y="162"
          width="80"
          height="66"
          rx="8"
          fill="#DDE5FB"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M270 166 322 122l52 44Z"
          fill="#155E43"
          stroke="#10231B"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <rect
          x="306"
          y="186"
          width="20"
          height="42"
          rx="4"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="4"
        />
        <circle
          cx="344"
          cy="180"
          r="8"
          fill="#F6F2E8"
          stroke="#10231B"
          strokeWidth="3.5"
        />
      </g>

      {/* Neighbourhood tree */}
      <g>
        <path
          d="M400 238v-38"
          stroke="#10231B"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle
          cx="400"
          cy="170"
          r="27"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="5"
        />
        <circle
          cx="379"
          cy="186"
          r="18"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="5"
        />
        <circle
          cx="421"
          cy="188"
          r="18"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="5"
        />
      </g>

      {/* Dotted routes from doorstep to hub, with live travelling packets */}
      <path
        d="M142 250c44 30 84 58 138 84"
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="2 12"
        opacity="0.55"
        className="hero-route-flow"
      />
      <path
        d="M458 228c-26 32-58 62-94 88"
        fill="none"
        stroke="#10231B"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="2 12"
        opacity="0.4"
        className="hero-route-flow"
      />
      <path
        d="M142 250c44 30 84 58 138 84"
        fill="none"
        stroke="#C9F26B"
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={100}
        className="hero-route-packet"
      />
      <path
        d="M458 228c-26 32-58 62-94 88"
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="4"
        strokeLinecap="round"
        pathLength={100}
        className="hero-route-packet hero-route-packet-delayed"
      />

      {/* Orbit rings around the hub */}
      <circle
        cx="350"
        cy="412"
        r="222"
        fill="none"
        stroke="#F6F2E8"
        strokeWidth="2.5"
        strokeDasharray="3 14"
        strokeLinecap="round"
        opacity="0.34"
        className="hero-orbit-slow"
      />
      <circle
        cx="350"
        cy="412"
        r="172"
        fill="none"
        stroke="#C9F26B"
        strokeWidth="2"
        strokeDasharray="2 10"
        strokeLinecap="round"
        opacity="0.55"
        className="hero-orbit-reverse"
      />

      {/* Central collection bin */}
      <circle
        cx="350"
        cy="412"
        r="182"
        fill="url(#hero-hub-glow)"
        className="hero-hub-pulse"
      />
      <g filter="url(#hero-shadow)">
        <circle
          cx="350"
          cy="412"
          r="142"
          fill="#0B1B15"
          stroke="#F6F2E8"
          strokeWidth="2"
          opacity="0.96"
        />
        <rect
          x="322"
          y="282"
          width="56"
          height="26"
          rx="12"
          fill="#F6F2E8"
          stroke="#10231B"
          strokeWidth="6"
        />
        <rect
          x="272"
          y="302"
          width="156"
          height="36"
          rx="16"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="6"
        />
        <path
          d="M292 338h116l-11 134a22 22 0 0 1-22 20h-50a22 22 0 0 1-22-20Z"
          fill="#F6F2E8"
          stroke="#10231B"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M350 372c25 16 25 42 0 64-25-22-25-48 0-64Z"
          fill="#155E43"
        />
        <path
          d="M350 390v62"
          stroke="#C9F26B"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M350 414c8-7 17-10 26-9M350 434c-8-7-17-10-26-9"
          fill="none"
          stroke="#C9F26B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M313 454h74"
          stroke="#10231B"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.18"
        />
      </g>

      {/* Material token: plastic */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[0].delay }}
      >
        <circle
          cx="174"
          cy="262"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <rect
          x="163"
          y="232"
          width="22"
          height="11"
          rx="4"
          fill="#5673F5"
          stroke="#10231B"
          strokeWidth="3.5"
        />
        <path
          d="M160 243h28l7 12v27a8 8 0 0 1-8 8h-26a8 8 0 0 1-8-8v-27Z"
          fill="#A8D5FF"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 262h28M160 278h28"
          stroke="#5673F5"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Material token: paper */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[1].delay }}
      >
        <circle
          cx="526"
          cy="262"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M505 238h32l12 12v34h-44Z"
          fill="#FFE2B8"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M537 238v12h12"
          fill="none"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M513 260h22M513 270h16M513 280h20"
          stroke="#10231B"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />
      </g>

      {/* Material token: glass */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[2].delay }}
      >
        <circle
          cx="123"
          cy="450"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <rect
          x="108"
          y="423"
          width="30"
          height="10"
          rx="4"
          fill="#E56B4A"
          stroke="#10231B"
          strokeWidth="3.5"
        />
        <path
          d="M112 433h22l6 9v27a8 8 0 0 1-8 8h-18a8 8 0 0 1-8-8v-27Z"
          fill="#BDE9E1"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M115 452h20"
          stroke="#155E43"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* Material token: metal */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[3].delay }}
      >
        <circle
          cx="577"
          cy="450"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <ellipse
          cx="577"
          cy="436"
          rx="18"
          ry="6"
          fill="#C9D4E2"
          stroke="#10231B"
          strokeWidth="3.5"
        />
        <path
          d="M559 436v28c0 4 8 7 18 7s18-3 18-7v-28"
          fill="#C9D4E2"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M559 449c0 4 8 7 18 7s18-3 18-7"
          fill="none"
          stroke="#10231B"
          strokeWidth="3"
          opacity="0.4"
        />
        <path
          d="M569 462h16"
          stroke="#E56B4A"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* Material token: organic */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[4].delay }}
      >
        <circle
          cx="187"
          cy="574"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M187 544c20 13 20 34 0 50-20-16-20-37 0-50Z"
          fill="#8FBF6A"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M187 558v35M187 572l-10-9M187 581l11-10"
          fill="none"
          stroke="#155E43"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="206"
          cy="590"
          r="7"
          fill="#E56B4A"
          stroke="#10231B"
          strokeWidth="3"
        />
      </g>

      {/* Material token: e-waste */}
      <g
        filter="url(#hero-shadow)"
        className="hero-token-float"
        style={{ animationDelay: TOKENS[5].delay }}
      >
        <circle
          cx="513"
          cy="574"
          r="40"
          fill="#FFFDF7"
          stroke="#10231B"
          strokeWidth="5"
        />
        <rect
          x="496"
          y="553"
          width="34"
          height="42"
          rx="7"
          fill="#5673F5"
          stroke="#10231B"
          strokeWidth="3.5"
        />
        <path
          d="M504 553v-7M513 553v-7M522 553v-7M504 595v7M513 595v7M522 595v7M496 563h-7M496 573h-7M496 583h-7M530 563h7M530 573h7M530 583h7"
          fill="none"
          stroke="#10231B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="513"
          cy="574"
          r="7"
          fill="#C9F26B"
          stroke="#10231B"
          strokeWidth="3"
        />
      </g>

      {/* Collection truck on the road */}
      <g className="hero-truck-bob">
        <circle
          cx="408"
          cy="650"
          r="8"
          fill="#F6F2E8"
          opacity="0.4"
          className="hero-puff"
        />
        <circle
          cx="404"
          cy="664"
          r="6"
          fill="#C9F26B"
          opacity="0.35"
          className="hero-puff hero-puff-delayed"
        />
        <g filter="url(#hero-shadow)">
          <rect
            x="418"
            y="592"
            width="170"
            height="112"
            rx="18"
            fill="#C9F26B"
            stroke="#10231B"
            strokeWidth="6"
          />
          <path
            d="M482 628c22 14 22 37 0 56-22-19-22-42 0-56Z"
            fill="#155E43"
          />
          <path
            d="M482 640v42"
            stroke="#C9F26B"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M430 622h24M430 638h18"
            stroke="#10231B"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.4"
          />
          <path
            d="M588 628h42l28 32v44h-70Z"
            fill="#F6F2E8"
            stroke="#10231B"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M604 640h22l18 20h-40Z"
            fill="#72C7D9"
            stroke="#10231B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M466 701v-6M598 701v-6"
            stroke="#10231B"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <g className="hero-wheel-spin">
            <circle
              cx="468"
              cy="720"
              r="25"
              fill="#10231B"
              stroke="#F6F2E8"
              strokeWidth="5"
            />
            <path
              d="M468 698v15M468 727v15M446 720h15M475 720h15"
              stroke="#C9F26B"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx="468" cy="720" r="7" fill="#C9F26B" />
          </g>
          <g className="hero-wheel-spin">
            <circle
              cx="640"
              cy="720"
              r="25"
              fill="#10231B"
              stroke="#F6F2E8"
              strokeWidth="5"
            />
            <path
              d="M640 698v15M640 727v15M618 720h15M647 720h15"
              stroke="#C9F26B"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx="640" cy="720" r="7" fill="#C9F26B" />
          </g>
        </g>
      </g>

      {/* Small foreground sprout and sorting crates */}
      <g>
        <g className="hero-sprout-sway">
          <path
            d="M72 704c0-38 24-64 62-64 0 38-24 64-62 64Z"
            fill="#C9F26B"
            stroke="#10231B"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M80 696c20-22 38-36 54-48"
            fill="none"
            stroke="#155E43"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M76 704v36"
          stroke="#10231B"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="226"
          y="654"
          width="64"
          height="58"
          rx="10"
          fill="#72C7D9"
          stroke="#10231B"
          strokeWidth="5"
        />
        <rect
          x="218"
          y="640"
          width="80"
          height="20"
          rx="9"
          fill="#F6F2E8"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M244 680h28M258 666v28"
          stroke="#10231B"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="300"
          y="668"
          width="54"
          height="44"
          rx="9"
          fill="#E56B4A"
          stroke="#10231B"
          strokeWidth="5"
        />
        <path
          d="M314 686h26M314 696h16"
          stroke="#10231B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
