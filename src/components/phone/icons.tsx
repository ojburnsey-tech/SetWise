const LINES = {
  classes: "M4 5.5h16v10H4zM9 20h6M12 15.5V20",
  papers: "M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 15.5h5",
  templates: "M4.5 4.5h15v15h-15zM4.5 9.5h15M10 9.5v10",
  school: "M3.5 10L12 5l8.5 5L12 15zM7 12.3v4.2c1.4 1.3 3 2 5 2s3.6-.7 5-2v-4.2",
};

export type TabIcon = keyof typeof LINES;

export function TabGlyph({ name }: { name: TabIcon }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={LINES[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
