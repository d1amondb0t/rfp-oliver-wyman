export function LaneLabel({ origin, destination }: { origin: string; destination: string }) {
  return (
    <span className="font-mono whitespace-nowrap">
      {origin} → {destination}
    </span>
  );
}
