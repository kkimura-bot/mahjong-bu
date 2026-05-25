import { cn } from "@/lib/utils";
import { MahjongLogo } from "./mahjong-logo";

type PageHeaderProps = {
  title: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  /** グループHOME用ロゴ表示モード */
  showLogo?: boolean;
  className?: string;
};

/** 背景に麻雀牌のシルエットを薄く散りばめるSVGパターン */
function TilePatternBg() {
  // 牌の文字を薄いopacityでランダム配置したSVGを背景として使う
  const tiles = ["東", "南", "西", "北", "中", "發", "白", "一", "九"];
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {tiles.map((tile, i) => {
        // 均等に横に並べる
        const x = (i % 9) * 12.5 + 4;
        const y = i < 5 ? 30 : 15;
        return (
          <text
            key={i}
            x={`${x}%`}
            y={y}
            fill="rgba(232,161,90,0.07)"
            fontSize="14"
            fontWeight="bold"
            fontFamily="Noto Sans JP, sans-serif"
            textAnchor="middle"
          >
            {tile}
          </text>
        );
      })}
    </svg>
  );
}

export function PageHeader({ title, left, right, showLogo = false, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-14 px-4 flex items-center justify-between overflow-hidden",
        "bg-[rgba(13,21,41,0.90)] backdrop-blur-[12px]",
        "border-b border-white/06",
        className
      )}
    >
      {/* 牌パターン背景 */}
      {showLogo && <TilePatternBg />}

      <div className="w-10 flex items-center justify-start relative z-10">{left}</div>

      {showLogo ? (
        /* グループHOMEはロゴを中央に表示 */
        <div className="flex-1 flex items-center justify-center relative z-10">
          <MahjongLogo size="sm" />
        </div>
      ) : (
        <h1 className="flex-1 text-center text-white font-bold text-base relative z-10">
          {title}
        </h1>
      )}

      <div className="w-10 flex items-center justify-end relative z-10">{right}</div>
    </header>
  );
}
