import { useId } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * Ikon 3D HEC: SVG murni (tanpa dependensi), bisa dipakai di Server maupun Client Component.
 * Palet: hijau, biru, oranye, pink, dan lilac dengan sisi gelap untuk efek 3D.
 */

export type Tone = "green" | "orange" | "pink" | "lilac" | "blue";

export interface Icon3DProps
  extends Omit<ComponentPropsWithoutRef<"svg">, "children" | "title"> {
  /** Ukuran dalam px atau satuan CSS. Default 96. */
  size?: number | string;
  /** Jika diisi, ikon diberi role="img" + label. Jika kosong, ikon dianggap dekoratif. */
  title?: string;
  /** Efek melayang pelan (otomatis mati saat prefers-reduced-motion). */
  animated?: boolean;
}

type Gradients = {
  main: (tone: Tone) => string;
  side: (tone: Tone) => string;
};

const TONES: Record<Tone, { main: [string, string][]; side: [string, string] }> = {
  green: {
    main: [
      ["0", "#f7fff3"],
      ["0.32", "#abff84"],
      ["0.72", "#0ae448"],
      ["1", "#087b32"],
    ],
    side: ["#0bc940", "#056b2a"],
  },
  orange: {
    main: [
      ["0", "#fffaf2"],
      ["0.32", "#ffd39b"],
      ["0.72", "#ff8709"],
      ["1", "#a84400"],
    ],
    side: ["#e66e00", "#8d3900"],
  },
  pink: {
    main: [
      ["0", "#fff8fe"],
      ["0.32", "#fec5fb"],
      ["0.72", "#f100cb"],
      ["1", "#79066e"],
    ],
    side: ["#cf23b5", "#75076a"],
  },
  lilac: {
    main: [
      ["0", "#fbfaff"],
      ["0.32", "#d4d0ff"],
      ["0.72", "#9d95ff"],
      ["1", "#5145b7"],
    ],
    side: ["#7770e8", "#40388e"],
  },
  blue: {
    main: [
      ["0", "#f2fdff"],
      ["0.32", "#9ceafa"],
      ["0.72", "#00bae2"],
      ["1", "#006985"],
    ],
    side: ["#008eae", "#00566e"],
  },
};

const ORANGE_ACCENT = "#ff8709";

function Frame({
  size = 96,
  title,
  animated = false,
  className,
  children,
  ...rest
}: Icon3DProps & { children: (g: Gradients) => ReactNode }) {
  const uid = useId().replace(/:/g, "");
  const g: Gradients = {
    main: (tone) => `url(#${uid}-${tone})`,
    side: (tone) => `url(#${uid}-${tone}-s)`,
  };
  const cls = ["icon3d-svg", animated ? "icon3d-float" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={cls}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      <defs>
        {(Object.keys(TONES) as Tone[]).map((tone) => (
          <g key={tone}>
            <linearGradient id={`${uid}-${tone}`} x1="0" y1="0" x2="1" y2="1">
              {TONES[tone].main.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
            <linearGradient id={`${uid}-${tone}-s`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={TONES[tone].side[0]} />
              <stop offset="1" stopColor={TONES[tone].side[1]} />
            </linearGradient>
          </g>
        ))}
        <filter id={`${uid}-blur`} x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <ellipse
        cx="64"
        cy="117"
        rx="38"
        ry="6"
        fill="#174353"
        opacity="0.22"
        filter={`url(#${uid}-blur)`}
      />
      {children(g)}
    </svg>
  );
}

/** Garis kilap putih transparan. */
function Gloss({ d, width = 4 }: { d: string; width?: number }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="#fffef8"
      strokeOpacity="0.7"
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Ikon                                                                */
/* ------------------------------------------------------------------ */

/** Buku terbuka: General English / materi belajar. */
export function BookIcon3D(props: Icon3DProps) {
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <path
            d="M8 40 Q38 32 64 46 Q90 32 120 40 L120 94 Q90 86 64 104 Q38 86 8 94 Z"
            fill={g.side("green")}
          />
          <path d="M14 30 Q40 24 64 38 L64 96 Q40 82 14 88 Z" fill={g.main("lilac")} />
          <path d="M114 30 Q88 24 64 38 L64 96 Q88 82 114 88 Z" fill={g.main("lilac")} />
          <path d="M64 38 L64 96" stroke="#5145b7" strokeOpacity="0.3" strokeWidth="2" />
          {[48, 60, 72].map((y) => (
            <g key={y} stroke="#00bae2" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d={`M26 ${y - 2} Q40 ${y - 6} 54 ${y + 4}`} />
              <path d={`M102 ${y - 2} Q88 ${y - 6} 74 ${y + 4}`} />
            </g>
          ))}
          <Gloss d="M22 38 Q38 34 52 42" />
        </>
      )}
    </Frame>
  );
}

/** Balon percakapan: Speaking / Conversation. */
export function ChatIcon3D(props: Icon3DProps) {
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <rect x="14" y="32" width="100" height="58" rx="26" fill={g.side("lilac")} />
          <path d="M38 82 L32 108 L66 86 Z" fill={g.side("lilac")} />
          <rect x="14" y="24" width="100" height="58" rx="26" fill={g.main("pink")} />
          <path d="M38 76 L32 104 L66 80 Z" fill={g.main("pink")} />
          {[42, 64, 86].map((cx) => (
            <circle key={cx} cx={cx} cy="53" r="7" fill={g.main("orange")} />
          ))}
          <Gloss d="M30 38 Q64 26 98 38" />
        </>
      )}
    </Frame>
  );
}

/** Bola dunia dengan cincin orbit: Kelas Online. */
export function GlobeIcon3D(props: Icon3DProps) {
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <ellipse
            cx="64"
            cy="62"
            rx="54"
            ry="15"
            transform="rotate(-20 64 62)"
            fill="none"
            stroke={g.side("orange")}
            strokeWidth="7"
          />
          <circle cx="64" cy="68" r="38" fill={g.side("blue")} />
          <circle cx="64" cy="62" r="38" fill={g.main("blue")} />
          <g fill="none" stroke="#fffef8" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round">
            <ellipse cx="64" cy="62" rx="16" ry="38" />
            <path d="M26 62 H102" />
            <path d="M31 44 Q64 54 97 44" />
            <path d="M31 80 Q64 70 97 80" />
          </g>
          <Gloss d="M38 40 Q50 28 66 26" />
          <path
            d="M10 62 A54 15 0 0 0 118 62"
            transform="rotate(-20 64 62)"
            fill="none"
            stroke={g.main("green")}
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      )}
    </Frame>
  );
}

/** Pin lokasi: Kelas Offline / Cabang. */
export function PinIcon3D(props: Icon3DProps) {
  const PIN =
    "M64 108 C64 108 26 72 26 48 A38 38 0 0 1 102 48 C102 72 64 108 64 108 Z";
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <path d={PIN} transform="translate(0 7)" fill={g.side("blue")} />
          <path d={PIN} fill={g.main("orange")} />
          <circle cx="64" cy="48" r="16" fill={g.main("pink")} />
          <Gloss d="M40 32 Q48 22 62 20" />
        </>
      )}
    </Frame>
  );
}

/** Toga wisuda: Persiapan Ujian / Prestasi. */
export function CapIcon3D(props: Icon3DProps) {
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <path d="M34 64 V88 Q64 106 94 88 V64 L64 78 Z" fill={g.side("green")} />
          <path d="M10 48 V57 L64 81 L118 57 V48 L64 72 Z" fill={g.side("blue")} />
          <path d="M10 48 L64 24 L118 48 L64 72 Z" fill={g.main("lilac")} />
          <Gloss d="M30 46 L58 33" />
          <path
            d="M104 54 V84"
            stroke={ORANGE_ACCENT}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="104" cy="90" r="7" fill={g.main("orange")} />
          <circle cx="64" cy="48" r="5" fill={g.main("green")} />
        </>
      )}
    </Frame>
  );
}

/** Piala: Sertifikat / Pencapaian. */
export function TrophyIcon3D(props: Icon3DProps) {
  const CUP = "M36 20 H92 V48 Q92 78 64 82 Q36 78 36 48 Z";
  return (
    <Frame {...props}>
      {(g) => (
        <>
          <g fill="none" stroke={ORANGE_ACCENT} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M38 30 H24 Q22 56 46 62" />
            <path d="M90 30 H104 Q106 56 82 62" />
          </g>
          <rect x="57" y="78" width="14" height="18" fill={g.side("blue")} />
          <rect x="38" y="94" width="52" height="14" rx="7" fill={g.side("blue")} />
          <rect x="38" y="89" width="52" height="14" rx="7" fill={g.main("blue")} />
          <path d={CUP} transform="translate(0 5)" fill={g.side("orange")} />
          <path d={CUP} fill={g.main("orange")} />
          <path
            d="M64 32 L69.5 43.5 L82 45.3 L73 54 L75.2 66.5 L64 60.5 L52.8 66.5 L55 54 L46 45.3 L58.5 43.5 Z"
            fill={g.main("pink")}
          />
          <Gloss d="M45 28 V46" />
        </>
      )}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export const ICONS_3D = {
  book: BookIcon3D,
  chat: ChatIcon3D,
  globe: GlobeIcon3D,
  pin: PinIcon3D,
  cap: CapIcon3D,
  trophy: TrophyIcon3D,
} as const;

export type Icon3DName = keyof typeof ICONS_3D;

/** Pemakaian dinamis berdasarkan nama, mis. dari data di `site-content.ts`. */
export function Icon3D({ name, ...props }: Icon3DProps & { name: Icon3DName }) {
  const Component = ICONS_3D[name];
  return <Component {...props} />;
}
