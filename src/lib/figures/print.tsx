import { Image as Photo, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import { figureArt, figureTitle, figuresOf, type HasFigures } from "./index";

export const FIGURE_FONT = "Symbols";

export function FigureViews({ of, caption, size, outer, shrink = 1 }: { of: HasFigures; caption: Style; size: number; outer?: Style; shrink?: number }) {
  const scale = Math.min(1.5, Math.max(0.95, size / 9.6)) * shrink;
  return figuresOf(of).map((figure, index) => {
    const art = figureArt(figure);
    const title = figureTitle(figure);
    return (
      <View key={index} wrap={false} style={{ marginBottom: 10, ...outer }}>
        {title ? <Text style={caption}>{title}</Text> : null}
        <View style={{ width: art.width * scale, maxWidth: "100%", aspectRatio: art.width / art.height, marginTop: title ? 4 : 0 }}>
          {art.image ? <Photo src={art.image.data} style={{ position: "absolute", left: `${(art.image.x / art.width) * 100}%`, top: `${(art.image.y / art.height) * 100}%`, width: `${(art.image.width / art.width) * 100}%`, height: `${(art.image.height / art.height) * 100}%` }} /> : null}
          <Svg viewBox={`0 0 ${art.width} ${art.height}`} style={{ width: "100%", height: "100%" }}>
            {art.shapes.map((s, i) => <Path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? (s.width ?? 1) : 0} strokeDasharray={s.dash} />)}
            {(art.letters ?? []).map((l, i) => (
              <Text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor ?? "middle"} fill={l.fill} style={{ fontFamily: FIGURE_FONT, fontSize: l.size, fontWeight: l.heavy ? "bold" : "normal" }}>{l.text}</Text>
            ))}
          </Svg>
        </View>
      </View>
    );
  });
}
