import PageLoadingSkeleton from "@/components/PageLoadingSkeleton";
export default function Loading() {
  return <main className="shell"><div className="content"><PageLoadingSkeleton variant="matches"/></div></main>;
}
