import { Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/stylesheet";

export function Fields({ total, scale, strong }: { total: number; scale: number; strong: Style }) {
  const cells: [string, number][] = [["Name", 3], ["Class", 1.1], ["Date", 1.2], ["Mark", 1.1]];
  return (
    <View style={{ flexDirection: "row", borderWidth: 0.9, borderColor: "#111111" }}>
      {cells.map(([name, share], i) => (
        <View key={name} style={{ flexGrow: share, flexBasis: 0, height: 34 * scale, paddingTop: 4, paddingHorizontal: 6, borderLeftWidth: i ? 0.9 : 0, borderColor: "#111111" }}>
          <Text style={{ fontSize: 8 * scale, lineHeight: 1.2 }}>{name}</Text>
          {name === "Mark" ? <Text style={{ ...strong, position: "absolute", right: 7, bottom: 5, fontSize: 11 * scale, lineHeight: 1.2 }}>{`/ ${total}`}</Text> : null}
        </View>
      ))}
    </View>
  );
}
