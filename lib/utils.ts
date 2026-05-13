export function pointsToUSDT(points: number): number {
  return parseFloat((points * 0.001).toFixed(4));
}

export function formatUSDT(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function getTier(memberCount: number): {
  name: string;
  color: string;
  min: number;
  max: number | null;
} {
  if (memberCount >= 100) return { name: "Legend", color: "#FFD700", min: 100, max: null };
  if (memberCount >= 50)  return { name: "Elite",  color: "#9B59B6", min: 50,  max: 99 };
  if (memberCount >= 20)  return { name: "Leader", color: "#2ECC71", min: 20,  max: 49 };
  if (memberCount >= 5)   return { name: "Builder", color: "#3498DB", min: 5,   max: 19 };
  return                         { name: "Starter", color: "#95A5A6", min: 0,   max: 4 };
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
